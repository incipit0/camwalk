"""Exercise the same atomic filesystem operations used on the VM without sudo."""

import hashlib
import io
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import call, patch

import release


class Deployment(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        (self.root / 'releases').mkdir()
        self.old = self.build('a', '1')
        release.link(self.root / 'current', self.old)
        release.link(self.root / 'runtime', self.old)
        self.service = self.enter_mock('systemctl')
        self.probe = self.enter_mock('check_origin')

    def enter_mock(self, name):
        mock = patch.object(release, name)
        self.addCleanup(mock.stop)
        return mock.start()

    def build(self, version, runtime):
        path = self.root / 'releases' / (version * 40 + '.test')
        path.mkdir()
        (path / 'RUNTIME_SHA').write_text(runtime * 64)
        return path

    def test_frontend_updates_preserve_runtime_and_one_prior_client(self):
        for version in 'bcd':
            candidate = self.build(version, '1')
            release.activate(self.root, candidate)
            release.prune(self.root)
        self.service.assert_not_called()
        self.assertEqual((self.root / 'current').resolve(), candidate)
        self.assertEqual((self.root / 'runtime').resolve(), self.old)
        self.assertEqual({p.name[0] for p in (self.root / 'releases').iterdir()}, set('acd'))

    def test_first_managed_release_backs_up_and_restarts(self):
        (self.old / 'RUNTIME_SHA').unlink()
        candidate = self.build('b', '1')
        release.activate(self.root, candidate)
        self.assertEqual(self.service.call_args_list, [
            call('start', 'camwalk-predeploy.service'), call('restart', 'camwalk.service')])
        self.probe.assert_called_once_with(candidate)
        self.assertEqual((self.root / 'runtime').resolve(), candidate)

    def test_backup_failure_leaves_everything_in_place(self):
        self.service.side_effect = RuntimeError('backup failed')
        with self.assertRaisesRegex(RuntimeError, 'backup failed'):
            release.activate(self.root, self.build('b', '2'))
        self.assertEqual((self.root / 'current').resolve(), self.old)
        self.service.assert_called_once_with('start', 'camwalk-predeploy.service')
        release.prune(self.root)
        self.assertEqual(list((self.root / 'releases').iterdir()), [self.old])

    def test_cleanup_stops_when_a_live_target_is_missing(self):
        self.build('b', '1')
        release.link(self.root / 'runtime', self.root / 'missing')
        with self.assertRaises(FileNotFoundError):
            release.prune(self.root)
        self.assertEqual(len(list((self.root / 'releases').iterdir())), 2)

    def test_failed_web_release_does_not_restart_node(self):
        self.probe.side_effect = [ValueError('bad client'), None]
        with self.assertRaisesRegex(ValueError, 'bad client'):
            release.activate(self.root, self.build('b', '1'))
        self.assertEqual((self.root / 'current').resolve(), self.old)
        self.service.assert_not_called()

    def test_failed_backend_restores_both_distinct_targets(self):
        web = self.build('b', '1')
        release.activate(self.root, web)
        candidate = self.build('c', '2')
        self.probe.side_effect = [ValueError('no handshake'), None]
        with self.assertRaisesRegex(ValueError, 'no handshake'):
            release.activate(self.root, candidate)
        self.assertEqual((self.root / 'current').resolve(), web)
        self.assertEqual((self.root / 'runtime').resolve(), self.old)
        self.assertEqual((self.root / 'previous').resolve(), self.old)
        self.assertEqual(self.service.call_args_list, [
            call('start', 'camwalk-predeploy.service'), call('restart', 'camwalk.service'),
            call('restart', 'camwalk.service')])
        self.probe.assert_called_with(web)

    def test_bad_digest_and_unsafe_paths_never_reach_current(self):
        path = self.root / 'bundle.tgz'
        with tarfile.open(path, 'w:gz') as archive:
            file = tarfile.TarInfo('../escaped')
            file.size = 3
            archive.addfile(file, io.BytesIO(b'bad'))
        with self.assertRaisesRegex(ValueError, 'checksum'):
            release.stage(self.root, path, 'a' * 40, '0' * 64)
        with self.assertRaises(tarfile.FilterError):
            release.stage(self.root, path, 'a' * 40, hashlib.sha256(path.read_bytes()).hexdigest())
        self.assertEqual(list((self.root / 'releases').iterdir()), [self.old])
        self.assertFalse((self.root / 'releases/escaped').exists())
