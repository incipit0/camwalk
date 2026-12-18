// Run with verify-earth.mjs. This imports assets without starting a game.
use eo_assets::glb::{cook_glb, cook_glb_with_colors};
use std::{env, fs, path::PathBuf};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    for filename in env::args_os().skip(1) {
        let path = PathBuf::from(filename);
        let bytes = fs::read(&path)?;
        let manifest = fs::read(path.with_extension("json"))?;
        let info: serde_json::Value = serde_json::from_slice(&manifest)?;
        let model = cook_glb(&bytes)?;
        let n = model.positions.len();
        assert_eq!(model.triangles(), info["stats"]["triangles"].as_u64().unwrap());
        assert_eq!(model.parts.len() as u64, info["stats"]["meshes"].as_u64().unwrap());
        assert_eq!(model.normals.len(), n);
        for (key, point) in [("min", model.min), ("max", model.max)] {
            for (i, x) in point.iter().enumerate() {
                assert!((*x as f64 - info["bounds"][key][i].as_f64().unwrap()).abs() < 0.001);
            }
        }
        if info["colorSource"] == "vertex" {
            // The normal loader and colour stream have separate entry points.
            let (painted, colors) = cook_glb_with_colors(&bytes)?;
            assert_eq!(painted.positions, model.positions);
            assert_eq!(colors.len(), n);
        }
        // The renderer stores two UV coordinates in a single u32. Check
        // that mapped triangles still have area after half-float rounding.
        let mut collapsed = 0;
        let uv = |i: u32| model.uv0[i as usize].map(|x| half::f16::from_f32(x).to_f32());
        for part in &model.parts {
            let material = &model.materials[part.material as usize];
            if material.extension_maps.is_empty() {
                continue;
            }
            assert_eq!(model.uv0.len(), n);
            let start = part.first_index as usize;
            for tri in model.indices[start..start + part.index_count as usize].chunks_exact(3) {
                let [a, b, c] = [uv(tri[0]), uv(tri[1]), uv(tri[2])];
                let area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
                if !area.is_finite() || area == 0.0 {
                    collapsed += 1;
                }
            }
        }
        let report = model.validate_quality();
        println!(
            "{} | {} triangles, {} parts, {collapsed} collapsed UVs, {} errors, {} warnings",
            path.display(),
            model.triangles(),
            model.parts.len(),
            report.errors.len(),
            report.warnings.len()
        );
        for msg in report.errors.iter().chain(&report.warnings) {
            eprintln!("  {msg}");
        }
        if !report.passed() || collapsed != 0 {
            return Err("Earth Online mesh validation failed".into());
        }
    }
    Ok(())
}
