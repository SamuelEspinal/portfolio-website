// Equations and worked examples follow the supplied Java Ray Tracing Guide.
export const rayTracingMath = {
  "deep-dive": [
    {
      equation: String.raw`\lVert\mathbf v\rVert=\sqrt{x^2+y^2+z^2},\qquad \widehat{\mathbf v}=\frac{\mathbf v}{\lVert\mathbf v\rVert},\qquad \mathbf P(t)=\mathbf O+t\mathbf D`,
      explanation: "What is normalizing you ask? " +
          "Normalizing divides each component by the vector's length. " +
          "For (3, 4, 0), that length is 5, giving (0.6, 0.8, 0). " +
          "When D has length one, t is also the distance traveled. " +
          "A ray from (0, 0, 0) along (0, 0, 1) reaches (0, 0, 3) at t = 3.",
    },
    {
      equation: String.raw`h=\tan(\theta/2),\quad w=\frac{W}{H}h,\quad x=(2u-1)w,\quad y=(1-2v)h,\quad \mathbf D=\frac{(x,y,1)}{\sqrt{x^2+y^2+1}}`,
      explanation: "The image plane is one unit in front of the camera. " +
          "Half the vertical field of view, theta, forms a right triangle with half-height h, so tangent gives us the height. " +
          "W/H expands it to the correct width. " +
          "At a 90 degree field of view with a square image, h and w are both 1. " +
          "The image center gives (x, y) = (0, 0), so its ray points straight forward.",
    },
  ],
  intersections: [
    {
      equation: String.raw`\begin{gathered}\mathbf m=\mathbf O-\mathbf C,\quad a=\mathbf D\cdot\mathbf D,\quad b=2(\mathbf m\cdot\mathbf D),\quad c=\mathbf m\cdot\mathbf m-r^2\\ at^2+bt+c=0,\qquad t=\frac{-b\pm\sqrt{b^2-4ac}}{2a}\end{gathered}`,
      explanation: "C is the sphere's center and r is its radius. " +
          "A point lies on the surface when its squared distance from C equals r squared. " +
          "Substituting O + tD for that point and expanding gives the quadratic above, where a, b, and c are the coefficients. " +
          "The discriminant, b squared - 4ac, determines whether there are real intersections. " +
          "For a sphere centered at (0, 0, 3) with radius 1, a forward ray from the origin gives t squared - 6t + 8 = 0. " +
          "The roots are 2 and 4, so the ray enters at 2 and exits at 4.",
    },
    {
      equation: String.raw`\begin{gathered}\mathbf E_1=\mathbf B-\mathbf A,\quad\mathbf E_2=\mathbf C-\mathbf A,\quad\mathbf T=\mathbf O-\mathbf A\\\mathbf P=\mathbf D\times\mathbf E_2,\quad\mathbf Q=\mathbf T\times\mathbf E_1,\quad\Delta=\mathbf E_1\cdot\mathbf P\\u=\frac{\mathbf T\cdot\mathbf P}{\Delta},\quad v=\frac{\mathbf D\cdot\mathbf Q}{\Delta},\quad t=\frac{\mathbf E_2\cdot\mathbf Q}{\Delta}\\u\ge0,\quad v\ge0,\quad u+v\le1,\quad t>0\end{gathered}`,
      explanation: "A, B, and C are the triangle's vertices. " +
          "Subtracting A from B and C gives the two edge vectors E1 and E2. " +
          "The cross and dot products solve for the distance t and the barycentric coordinates u and v. " +
          "The three vertex weights are 1 - u - v, u, and v. " +
          "All three must be nonnegative for the hit to be inside the triangle. " +
          "I also reject a near-zero determinant before dividing, because that means the ray is nearly parallel to the triangle or the triangle has no area. " +
          "These u and v values describe the triangle, separate from the camera coordinates used earlier.",
    },
  ],
  "light-bounces": [
    {
      equation: String.raw`\mathbf N=\frac{\mathbf P-\mathbf C}{\lVert\mathbf P-\mathbf C\rVert},\qquad \mathbf O_{\mathrm{bounce}}=\mathbf P+\varepsilon\mathbf N,\qquad \mathbf T_{k+1}=\mathbf T_k\odot\boldsymbol\rho_k`,
      explanation: "The first expression gives a sphere's outward normal by normalizing the vector from its center to the hit point. " +
          "Epsilon is the small offset that starts the next ray above the surface. " +
          "Throughput T begins at (1, 1, 1), and the circle-dot symbol multiplies matching RGB channels. " +
          "A mirror tint of (0.92, 0.95, 0.98) followed by a floor albedo of (0.32, 0.34, 0.37) leaves (0.2944, 0.323, 0.3626). " +
          "When the path reaches a light, this multiplier determines how much of its radiance reaches the pixel.",
    },
  ],
  sampling: [
    {
      equation: String.raw`\overline{\mathbf L}_N=\frac{1}{N}\sum_{i=1}^{N}\mathbf L_i,\qquad \operatorname{Var}(\overline L_N)=\frac{\sigma^2}{N},\qquad \operatorname{SD}(\overline L_N)=\frac{\sigma}{\sqrt N}`,
      explanation: "Each L is one sampled path's radiance contribution, and the bar over L represents their average. " +
          "The variance and standard deviation formulas assume independent samples with the same variance. " +
          "Variance falls with 1/N, while standard deviation falls with 1/sqrt(N). " +
          "Going from 8 to 512 samples means 64 times as many samples, so the expected random variation falls by a factor of 8. " +
          "The visible change also depends on the lighting and display conversion.",
    },
    {
      equation: String.raw`u=\frac{i+\xi_x}{W},\qquad v=\frac{j+\xi_y}{H},\qquad \xi_x,\xi_y\sim U[0,1)`,
      explanation: "i and j identify the pixel, while W and H are the image dimensions. " +
          "Each xi is an independent uniform random offset in [0, 1), which picks a position within that pixel. " +
          "Using 0.5 every time would aim at the center. " +
          "Drawing new offsets lets the average include both sides of an edge, reducing jagged outlines through anti-aliasing.",
    },
    {
      equation: String.raw`f_r=\frac{\boldsymbol\rho}{\pi},\qquad p(\mathbf D)=\frac{\cos\theta}{\pi},\qquad \frac{f_r\cos\theta}{p(\mathbf D)}=\boldsymbol\rho`,
      explanation: "The Lambertian reflection function f_r describes a matte surface, with rho representing its albedo. " +
          "Theta is the angle between the surface normal and the outgoing direction, and the cosine accounts for the projected area. p(D) is the probability density of sampling that direction. " +
          "Dividing the projected reflectance by p(D) compensates for sampling some directions more often. " +
          "With cosine-weighted sampling, the cosine and 1/pi factors cancel, leaving the albedo as the bounce weight. " +
          "This applies to directions on the outward hemisphere.",
    },
  ],
  reflections: [
    {
      equation: String.raw`\mathbf R=\mathbf D-2(\mathbf D\cdot\mathbf N)\mathbf N`,
      explanation: "For a unit normal N, (D · N)N is the normal component of the incoming direction D. " +
          "Subtracting that component twice reverses it while preserving the tangent component. " +
          "With D = (0.6, 0, -0.8) and N = (0, 0, 1), the dot product is -0.8 and the reflected direction is (0.6, 0, 0.8). " +
          "The sideways movement stays the same while the depth direction flips.",
    },
    {
      equation: String.raw`\mu=\xi^{1/(n+1)},\qquad p(\mathbf D)=\frac{n+1}{2\pi}\cos^n\alpha,\qquad \mathbf w=\boldsymbol\rho\frac{n+2}{n+1}\max(0,\mathbf N\cdot\mathbf D)`,
      explanation: "Alpha is the angle away from the perfect reflection direction, and mu is its cosine. " +
          "Raising a uniform random xi to 1/(n + 1) samples the Phong lobe, where n is the gloss exponent. " +
          "A larger n concentrates the samples closer to the reflection direction. " +
          "Dividing the modified Phong reflectance by the sampling density cancels the lobe term and leaves the weight w shown above. " +
          "With n = 40 and a surface cosine of 0.8, the scalar weight before the RGB tint is 42 times 0.8 divided by 41, or about 0.820. " +
          "Samples below the surface contribute zero.",
    },
  ],
  "depth-of-field": [
    {
      equation: String.raw`t_f=\frac{z_f}{D_z},\quad \mathbf P_f=t_f\mathbf D,\quad r=a\sqrt\xi,\quad\phi=2\pi\eta,\quad\mathbf A=(r\cos\phi,r\sin\phi,0),\quad\mathbf D'=\frac{\mathbf P_f-\mathbf A}{\lVert\mathbf P_f-\mathbf A\rVert}`,
      explanation: "The pinhole ray meets the focus plane at depth z_f. " +
          "Dividing z_f by D_z gives the ray parameter t_f, and multiplying by D gives the focus point P_f because the camera starts at the origin. " +
          "The aperture radius is a. " +
          "Independent uniform draws xi and eta choose the radius and angle of a starting point A on its disk. " +
          "Since disk area grows with radius squared, a times sqrt(xi) gives uniform area sampling. " +
          "Normalizing P_f - A then gives the new direction. " +
          "Rays from different aperture points agree at P_f and spread apart at other depths.",
    },
  ],
  "direct-light": [
    {
      equation: String.raw`p_A=\frac{1}{KA},\qquad \mathbf L_{\mathrm{direct}}=(\mathbf T\odot\boldsymbol\rho\odot\mathbf L_e)\frac{V\max(0,\cos\theta_s)|\cos\theta_l|}{\pi d^2p_A}`,
      explanation: "K is the number of emitting triangles and A is the area of the selected triangle. " +
          "Choosing a triangle uniformly and then a point uniformly on its surface gives an area density p_A = 1/(KA). " +
          "V is 1 when the shadow ray reaches that light without an obstruction and 0 when it is blocked. " +
          "The surface cosine accounts for incoming light projected onto the surface. " +
          "The light cosine and squared distance convert its sampled area into solid angle. " +
          "Dividing by p_A accounts for how the point was sampled. " +
          "Throughput T, albedo rho, and emitted radiance L_e are multiplied channel by channel.",
      example: "For the two ceiling triangles, each with area 2.625, the inverse density is 5.25. At distance 3 with both cosines equal to 1, the geometric factor is 5.25 / (9 pi), or about 0.186. Throughput, albedo, and emitted light then scale that contribution.",
    },
  ],
  "mesh-and-bvh": [
    {
      equation: String.raw`\begin{gathered}t_{a,1}=\frac{b_{a,\min}-O_a}{D_a},\quad t_{a,2}=\frac{b_{a,\max}-O_a}{D_a}\\t_{\mathrm{enter}}=\max_a\min(t_{a,1},t_{a,2}),\quad t_{\mathrm{exit}}=\min_a\max(t_{a,1},t_{a,2})\\t_{\mathrm{exit}}\ge\max(t_{\mathrm{enter}},0)\end{gathered}`,
      explanation: "For each axis, the two box faces give the ray parameters where that coordinate enters and leaves the box. " +
          "Taking the largest entry and smallest exit finds the interval shared by X, Y, and Z. " +
          "The box is hit if that interval exists at t >= 0. " +
          "An X interval of [2, 6] and a Z interval of [4, 8] overlap at [4, 6], provided Y allows that interval too. " +
          "A zero direction component is handled separately to avoid division by zero. " +
          "Its fixed coordinate must already lie within that axis's bounds.",
    },
  ],
  "better-search": [
    {
      equation: String.raw`A=2(xy+xz+yz),\qquad C_{\mathrm{split}}=A_LN_L+A_RN_R`,
      explanation: "x, y, and z are the box's side lengths, so 2(xy + xz + yz) gives its total surface area. " +
          "The split score multiplies each child box's area by its triangle count and adds the two results. " +
          "Two groups of 50 triangles in boxes of area 12 score 1,200. " +
          "A split with 20 triangles in area 3 and 80 in area 9 scores 780, so the uneven split wins. " +
          "Dividing by the parent area would give the same ordering because that area is shared by every candidate.",
    },
  ],
  cuda: [
    {
      equation: String.raw`S=\frac{t_{\mathrm{Java}}}{t_{\mathrm{CUDA}}},\qquad S_{\mathrm{preview}}=\frac{2452.886}{40.810}\approx60.11,\qquad S_{\mathrm{full}}=\frac{7339.283}{295.740}\approx24.82`,
      explanation: "Speedup S is the Java time divided by the CUDA time for the same workload. " +
          "The preview gives 2452.886 / 40.810, or about 60.11 times faster. " +
          "The full-detail model gives 7339.283 / 295.740, or about 24.82 times faster. " +
          "These are warmed median pass times with the same scene and sample budget, including display encoding and frame readback from the GPU.",
    },
  ],
  precision: [
    {
      equation: String.raw`\varepsilon_t=2\times10^{-5}\max(1,t_{\mathrm{CPU}})`,
      explanation: "The distance tolerance has a fixed minimum and grows with the CPU hit distance. " +
          "At t = 5, multiplying max(1, 5) by 0.00002 gives a tolerance of 0.0001 scene units. " +
          "This allows for small differences between the CPU and GPU calculations. ",
    },
  ],
  "city-lighting": [
    {
      equation: String.raw`P_i=A_iY(\mathbf L_i),\qquad p_i=0.95\frac{P_i}{\sum_jP_j}+\frac{0.05}{n},\qquad p_A=\frac{p_i}{A_i}`,
      explanation: "A_i is the emitting triangle's area and Y(L_i) is the luminance of its emitted color. " +
          "Their product estimates its power. " +
          "The first term gives 95 percent of the selection probability to each light's share of total power. " +
          "The remaining 5 percent is spread uniformly across n lights. " +
          "Two equal-area lights with luminances 1 and 3 therefore get probabilities of 0.2625 and 0.7375. " +
          "The chosen point is still uniform over that light's area, giving the combined area density p_i / A_i. " +
          "Using this density in the estimator compensates for selecting brighter lights more often.",
    },
  ],
  "wet-pavement": [
    {
      equation: String.raw`\mu=|\mathbf N\cdot\mathbf D|,\qquad F=F_0+(1-F_0)(1-\mu)^5`,
      explanation: "F_0 is the coat's reflectance at normal incidence. " +
          "Mu is the absolute dot product of the surface normal and the incident direction. " +
          "At mu = 1, the view is perpendicular to the surface and F equals F_0. " +
          "As mu approaches zero, the view becomes shallow and the coat reflects more. " +
          "With water's F_0 = 0.02 and mu = 0.2, Schlick's approximation gives F of about 0.341. " +
          "The tracer chooses a coat bounce with probability F and a diffuse bounce with probability 1 - F.",
    },
    {
      equation: String.raw`d=\left(\frac{\Delta x}{r_x}\right)^2+\left(\frac{\Delta z}{r_z}\right)^2,\qquad w=1-t^2(3-2t),\qquad \frac{dw}{dt}=-6t(1-t)`,
      explanation: "Delta x and delta z are the offsets from the puddle's center, and r_x and r_z are its elliptical radii. " +
          "The first expression measures squared elliptical distance. " +
          "After adding a small spatial variation, that distance maps to a clamped transition t from 0 at the wet center to 1 at the dry end. " +
          "The smoothstep expression gives full water coverage at t = 0 and none at t = 1. " +
          "Its derivative is zero at both ends, so the material fades smoothly into the asphalt.",
      example: "If coat strength F is 0.34 and water coverage w is 0.5, the water reflection branch gets probability Fw = 0.17. The rough asphalt coat gets F(1 - w) = 0.17, and the diffuse base gets 1 - F = 0.66. The probabilities sum to 1.",
    },
  ],
};
