import { createLucideIcon } from "lucide-react";

/*
 * Sharp, solid planes from Google's Material Symbols (Apache 2.0), wrapped so they take the same props as the
 * lucide icons. Their paths use a 960-unit grid: each transform scales one down and centers it in lucide's 24.
 */
const solid = { fill: "currentColor", stroke: "none" };

/** A plane in the air, turned to point up and right. */
export const Plane = createLucideIcon("plane-sharp", [
  ["path", { ...solid, transform: "translate(12 12) scale(0.0278) translate(-619.1 -59.2) rotate(45)", d: "M279.98-74.02v-90.65l124.72-86.24v-164.83L74.02-282.02v-110.37L404.7-624.35v-186.56q0-30.68 22.19-52.99 22.2-22.32 53.11-22.32t53.11 22.32q22.19 22.31 22.19 52.99v186.56l330.92 231.96v110.37L555.3-415.74v164.83l123.48 86.24v90.65L480-134.46 279.98-74.02Z", key: "plane" }],
]);

export const PlaneTakeoff = createLucideIcon("plane-takeoff-sharp", [
  ["path", { ...solid, transform: "translate(12 12) scale(0.0255) translate(-456 483.6)", d: "M114.02-114.02v-67.89h732.2v67.89h-732.2Zm68.39-210L34.63-569.91l86.41-23.92 117.72 98.48 158.31-43.56-214.96-286.2 106.13-28.15L599.67-592.3l183.76-50q30.44-7.24 56.49 8.59 26.06 15.84 34.3 46.51 8.24 29.44-5.74 55.49-13.98 26.06-42.41 34.3L182.41-324.02Z", key: "plane" }],
]);

export const PlaneLanding = createLucideIcon("plane-landing-sharp", [
  ["path", { ...solid, transform: "translate(12 12) scale(0.0255) translate(-480.1 525.2)", d: "M114.02-114.02v-67.89h732.2v67.89h-732.2Zm639.7-209.72-639.7-182.67v-287.33l86.18 24.15 50.23 144.48 157.79 45.33-36.24-356.68 105.13 30.16 132.72 384.67 182.28 51.76q23.19 7.24 38.65 26.82 15.46 19.57 15.46 46.01 0 33.91-27.18 59.34-27.17 25.44-65.32 13.96Z", key: "plane" }],
]);
