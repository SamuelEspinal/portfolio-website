import cover from "../../rsc/ray-tracing/coverImage.png";
import sphere from "../../rsc/ray-tracing/images/sphere03.png";
import litSpheres from "../../rsc/ray-tracing/images/sphere08.png";
import glossy from "../../rsc/ray-tracing/images/studio16-128spp.png";
import lineup from "../../rsc/ray-tracing/images/lineup20-512spp.png";
import lens from "../../rsc/ray-tracing/images/lineup21-lens-512spp.png";
import room from "../../rsc/ray-tracing/images/room22-64spp.png";
import directRoom from "../../rsc/ray-tracing/images/room23-direct-64spp.png";
import mirrors from "../../rsc/ray-tracing/images/room29-octane-mirrors-direct-8spp.png";
import box from "../../rsc/ray-tracing/images/triangle-tests-box.png";
import bvh from "../../rsc/ray-tracing/images/triangle-tests-bvh.png";
import roadLow from "../../rsc/ray-tracing/images/road-cuda-preview-8spp.png";
import roadHigh from "../../rsc/ray-tracing/images/road-cuda-preview-512spp.png";
import uniformCity from "../../rsc/ray-tracing/images/road-cuda-city-uniform-128spp.png";
import weightedCity from "../../rsc/ray-tracing/images/road-cuda-city-power-128spp.png";
import wetStreet from "../../rsc/ray-tracing/images/storefront-cuda-soft-water-1080p-1024spp.png";

export const rayTracing = {
  title: "Ray Tracing",
  summary: "A ray tracer built in Java with CUDA rendering on the GPU.",
  cover,
  coverAlt: "Rendered Octane under a Rocket League storefront sign, reflected in wet pavement.",
  overview: [
    "This is my Ray Tracing project. It all started with watching Sebastian Lague's ray tracing series (as my projects I start are often first given interest from seeing him create his projects). " +
    "It started as me thinking \"Hey that seems like it would be fun to do on my own\", and turned into me trying something way outside my initial scope",
    "The idea behind ray tracing is to follow a ray from the camera into a scene and figure out what it hits. We actually follow this backwards compared to how light actually works. " +
    "In reality, we see only what light hits our eyes, for a program, that would introduce tons of waste as we would also be simulating all the light that DOESNT reach our eyes (the camera). " +
    "Path tracing takes this further by following the bounces of light from those surfaces to estimate how light reaches the camera. The images and breakdown below show how those pieces come together and how I ultimately made the final render shown above.",
  ],
  sections: [
    {
      id: "deep-dive",
      title: "Deep Dive into the Code",
      paragraphs: [
        "It starts with figuring out a way to turn a pixel into a direction. A ray has an origin and a direction. " +
        "A point along that ray is P(t) = O + tD, where O is the origin, D is the direction, and t tells us how far along that direction to travel.",
        "My camera in the scene (which acts as the eye) starts at the origin and looks along the positive Z axis. " +
        "Each pixel in that view maps to a point on an imaginary image plane in front of it. " +
        "We then create a field of view variable that sets the height of the plane, and the image's aspect ratio sets its width. " +
        "If we normalize the vector to that point, that gives us the direction for the ray.",
      ],
      code: "double x = (2.0 * u - 1.0) * halfWidth;\ndouble y = (1.0 - 2.0 * v) * halfHeight;\nVector3 direction = new Vector3(x, y, 1.0).normalized();\nreturn new Ray(ORIGIN, direction);",
      after: [
        "So whats going on here? " +
        "u and v describe a position across the image from 0 to 1. " +
        "The first two lines move that position onto the camera's image plane. " +
        "The Y coordinate is flipped because image rows count downward, while the camera's Y axis points upward. " +
        "The last two lines create the normalized ray that shoots through that point.",
      ],
    },
    {
      id: "intersections",
      title: "Finding What the Ray Hits",
      paragraphs: [
        "The first shape I was going to render was a sphere. Substituting the ray equation into the sphere equation gives a quadratic. " +
        "Its roots tell us where the ray enters and exits the sphere. A negative discriminant means the ray misses and didnt hit the sphere. ",
        "If both intersections are in front of the camera the nearest one is kept so that we can perceive depth and distance. " +
        "If the ray starts inside the sphere, the entry is behind it, so I use the positive exit instead. " +
        "That matters with multiple objects, I compare their hit distances and keep the closest valid result. " +
        "In the image below that is what lets the orange sphere cover part of the blue one.",
        "Later on were going to be using triangles. Triangles use the Möller–Trumbore intersection test. " +
        "This intersection test finds a distance along the ray and two coordinates within the triangle. " +
        "Those coordinates that it finds tell us whether the point is actually inside its three edges. " +
        "This becomes super important later, because the Octane and 90% of the scene are made of triangles. " +
        "Below are the sphere and triangle equations: ",
      ],
      images: [{ image: sphere, imageAlt: "Flat orange sphere overlapping a cyan sphere against black.", caption: "The first overlapping spheres. At this stage, a hit only chooses a flat color." }],
    },
    {
      id: "light-bounces",
      title: "Giving the Shapes Light",
      paragraphs: [
        "The flat colors were are getting back tells us that the ray hit something and what color the object is, but it does not tell us how that object is lit. " +
        "In order for that to happen, I need to get the surface normal (the direction perpendicular to the surface at the hit point). " +
        "On a sphere, it points from the center toward the point we hit.",
        "Each surface type changes how much red, green, and blue survives along that path. This running multiplier is called throughput. " +
        "The surface's albedo controls how much light it reflects in each color channel. " +
        "An orange surface keeps more red than blue etc etc. " +
        "Following more than one bounce also lets a colored wall or floor affect the color of another object as the light from one can mix with the light from another.",
        "Additionally I also offset the start of a bounce slightly away from its surface. " +
        "I do this because without this small step floating point rounding can make a ray immediately hit the same surface again."
      ],
      images: [{ image: litSpheres, imageAlt: "Orange and cyan spheres with shaded surfaces on a black background.", caption: "The spheres with surface color and sampled lighting." }],
    },
    {
      id: "sampling",
      title: "Why the Image Starts Grainy",
      paragraphs: [
        "A single random path is a rough estimate of the light at a pixel, " +
        "which means some paths find a bright light and others contribute very little. " +
        "To combat this we average more paths to even out the estimate. " +
        "That is why early renders look grainy and become smoother as the sample count increases.",
        "The renderer keeps a running sum across passes so each pass adds to the image instead of starting over from scratch again. This is the \"spp\" you might see on images here which stands for Samples Per Pixel. " +
        "The average is then calculated in linear light before the display conversion. " +
        "For independent samples with similar variance taking four times as many samples cuts the expected random variation by half.",
        "Furthermore, I also \"jitter\" the camera ray within each pixel so that " +
        "if a shape covers only part of a pixel, some rays see the shape and others see the background. " +
        "If we then average them, itll smooth the edges of the image. This is Anti Aliasing if you have ever seen that option in the setting when playing a game",
        "For diffuse bounces, cosine-weighted sampling favors directions closer to the normal. " +
        "These directions contribute more to matte lighting. " +
        "Its probability density cancels the cosine and 1/pi factors in the Lambertian reflection calculation, leaving the surface albedo as the bounce multiplier.",
      ],
      images: [
        { image: roadLow, imageAlt: "Road scene with visible grain at eight samples per pixel.", caption: "8 samples per pixel." },
        { image: roadHigh, imageAlt: "The same road scene with smoother shading at 512 samples per pixel.", caption: "512 samples per pixel at the same resolution." },
      ],
    },
    {
      id: "reflections",
      title: "Mirrors and Glossy Surfaces",
      paragraphs: [
        "When light hits a perfect mirror, it sends a ray in one reflected direction. " +
        "The formula is R = D - 2(D dot N)N. " +
        "It reverses the part of the incoming direction that points into the surface while keeping the part that runs along it. ",
        "If you wanted to do a glossy surface instead, it would sample values around that reflection direction. " +
        "A larger Phong exponent keeps the samples closer to the perfect reflection and gives a sharper highlight while " +
        "a lower exponent spreads them out and blurs the reflection.",
        "The amount of times you allow the light to bounce matters too. " +
        "A mirror ray might hit the floor before it reaches a light so " +
        "stopping at the floor leaves that path with no light contribution and we never see it... " +
        "Allowing another bounce gives it a chance to find a light source. " +
        "If we have two facing mirrors the scene will repeat itself farther and farther into the image until the path reaches the bounce limit.",
      ],
      images: [
        { image: glossy, imageAlt: "Studio scene with a glossy sphere showing blurred reflections.", caption: "Glossy reflections spread around the perfect mirror direction." },
        { image: mirrors, imageAlt: "Octane and ceiling lights repeated between facing mirrors.", caption: "Facing mirrors with a limited bounce budget. This early render uses eight samples per pixel." },
      ],
    },
    {
      id: "depth-of-field",
      title: "Depth of Field",
      paragraphs: [
        "To add depth of field, I give the camera an aperture disk so the rays can start at different points instead of all coming from the same origin. " +
        "Those rays are then aimed toward the same point on a focus plane.",
        "Objects near that plane stay sharp because the rays meet at the focus point, while objects at other depths blur as the paths spread out. " +
          "I sample the disk radius with a square root to keep the samples uniform across its area. " +
          "Setting the aperture radius to zero returns the camera to the pinhole version.",
      ],
      images: [
        { image: lineup, imageAlt: "Five colored spheres with the pinhole camera.", caption: "Pinhole camera." },
        { image: lens, imageAlt: "The same sphere lineup with depth of field and the red sphere near focus.", caption: "Aperture sampling with the red sphere near the focus plane." },
      ],
    },
    {
      id: "direct-light",
      title: "Finding the Light More Often",
      paragraphs: [
        "Inside an enclosed room randomly bouncing rays have to eventually find a small light in the ceiling in order for us to see them. " +
          "Many never reach it before the bounce limit, which leaves a lot of noise in the image. " +
          "To reduce that I added something called direct light sampling.",
        "How it works is I pick a point on an emitting triangle and send a shadow ray toward it. " +
          "If another object blocks that path, the contribution is zero. " +
          "If the light is visible, I calculate its contribution using the emitted radiance, distance, the angles at both surfaces, and the probability of selecting that point.",
        "The regular bounce still gathers indirect light from the rest of the scene. " +
          "I also need to avoid counting the same light twice, so a diffuse bounce that goes straight to a triangle covered by direct sampling skips that emission. This is a big performance increase... " +
          "Camera rays and mirror or glossy paths still collect it though. " +
          "Both sides of the comparison below use the same sample count (The SPP mentioned earlier) but the after has direct light sampling. Notice how much clearer the after is.",
      ],
      images: [
        { image: room, imageAlt: "Colored room with noisy lighting from random bounces.", caption: "64 samples per pixel without direct light sampling." },
        { image: directRoom, imageAlt: "Same colored room with smoother walls and sphere shading.", caption: "64 samples per pixel with direct ceiling-light sampling." },
      ],
    },
    {
      id: "mesh-and-bvh",
      title: "The Octane",
      paragraphs: [
        "Once the triangles were working, I could combine them into meshes and bring in the Octane. " +
          "The full model has 43,646 triangles, while the simplified preview you saw earlier uses 1,658. " +
          "I assign different materials to the paint, tires, windows, and rims so each part responds and reacts to light differently.",
        "However, remember how every ray needs to find the closest object? " +
        "Testing every triangle becomes expensive once we add a model, especially when each camera ray creates more bounce and shadow rays.",
        "To solve this expanding performance issue, we need something called bounding volume hierarchy, or BVH, which groups triangles inside boxes. " +
        "If a ray misses a box, it skips everything inside it. " +
        "The remaining boxes lead to smaller groups until we reach a leaf and test its triangles. " +
        "In the simplified Octane (the one with 1658 triangles) room, a full scan needed 866,764,800 triangle tests for 518,400 primary rays. " +
        "Adding just one box around the entire model reduced that to 190,265,982. " +
        "The first recursive BVH brought it down to 11,066,695.",
        "To get this recursive BVH, we take the first box we made around the whole model, and cut it lengthwise in half. " +
        "Then for each of those boxes we do the same, until we reach a set depth."
      ],
      images: [
        { image: box, imageAlt: "Triangle-test diagnostic with a bright region around the Octane.", caption: "One box around the model. Brighter pixels mean more triangle tests." },
        { image: bvh, imageAlt: "Much darker triangle-test diagnostic after adding the BVH.", caption: "The recursive BVH on the same brightness scale." },
      ],
    },
    {
      id: "better-search",
      title: "Making the Search More Efficient",
      paragraphs: [
        "The first BVH split the triangles around their median on the longest axis. " +
          "To take optimization further, I added nearer child ordering so the ray checks the closer box first. " +
          "If that branch gives us a hit before the ray could enter the farther box, we can skip the farther branch entirely.",
        "I also added surface area heuristic splitting (SAH) which scores each possible cut using the child boxes' surface areas and triangle counts. " +
          "An uneven split can give a better result than dividing the triangles equally if it produces tighter boxes. " +
          "Grouping the triangle centers into bins lets the builder reuse bounds when comparing cuts.",
        "On the same primary-ray test, nearer-first traversal brought triangle tests down to 9,200,151, and the surface-area tree reduced them again to 8,099,977. " +
        "Its important to note that smaller leaves did not always make the renderer faster. " +
        "They reduced triangle tests but increased box tests. Box tests being the program finding which box was hit, if we add a bunch of boxes then we add more work, so a balance was needed." +
        "I measured the time spent rendering while tweaking the depth of our BVH to balance how many boxes vs triangles was optimal for performance.",
      ],
    },
    {
      id: "cuda",
      title: "Moving the Rendering to the GPU",
      paragraphs: [
        "After getting the Java renderer working, I added CUDA to move the rendering onto my GPU. " +
          "Each pixel gets its own thread, random state, and running color sum. " +
          "The GPU then follows the camera, shadow, and bounce rays using the same scene and material behavior.",
        "The BVH is stored in compact arrays for the GPU and " +
        "a node uses 32 bytes for its bounds and two integers. " +
        "A branch we create stores the index of its first child, with the second child placed right beside it. " +
        "This halves the node storage compared with the 64-byte CPU layout.",
        "In the mirror-room benchmark, the simplified model took about 2,453 ms per one-sample pass in Java and 40.8 ms in CUDA which is including frame readback. " +
          "The full-detail model went from about 7,339 ms to 295.7 ms. " +
          "That gives speedups of roughly 60 times and 25 times for those runs.",
        "The comparison used an i5-12600KF, an RTX 3060 Ti, a 960 by 540 image, and a 20-bounce limit. " +
        "It measured warmed passes and excluded scene setup, compilation, and PNG writing. " +
        "*Scene complexity changes the result, so those speedups were specific to that benchmark.",
      ],
    },
    {
      id: "precision",
      title: "Making Sure Both Renderers Agree",
      paragraphs: [
        "To check that the GPU was still finding the correct surfaces, I compared Java and CUDA using rays through the center of each pixel. " +
          "For each ray, I checked the shape it hit and the distance to that hit.",
        "Floating point precision matters here because a ray near a shared triangle edge can round onto the neighboring triangle. " +
          "The checks distinguish those equal-distance edge ties from hits on unrelated triangles. " +
          "I also needed double precision in the sphere intersection calculations near grazing hits to make them agree with Java.",
        "The full-detail 1080p road scene passed all 2,073,600 centered-ray comparisons after the precision changes. " +
        "The later 2160p storefront still had three disagreements out of 3,732,480 centered rays, all extremely close to triangle edges. ",
      ],
    },
    {
      id: "city-lighting",
      title: "Lighting the City",
      paragraphs: [
        "For the city scene, I added neon signs, windows, and streetlights. " +
          "The signs use emitting triangles, which means they also light the objects around them. " +
          "With 1,108 emitting triangles, selecting every light with the same probability spends many samples on dim windows while rarely picking the bright fixture over the car.",
        "To reduce that noise, I use power-weighted sampling based on each light's area and emitted luminance. " +
          "I give 95 percent of the selection probability to that estimate and keep 5 percent uniform so every light still has a chance of being picked. " +
          "The lighting calculation accounts for the selection probability so this change does not incorrectly increase the light contribution.",
        "The bright fixture's two triangles went from about 0.18 percent of selections to 28.3 percent. " +
        "The comparison below keeps the scene and sample count fixed. " +
        "More of the samples find the lights that matter most to this view, reducing the bright speckles on the car and pavement.",
      ],
      images: [
        { image: uniformCity, imageAlt: "City render with bright speckles across the car and street.", caption: "Uniform light selection at 128 samples per pixel." },
        { image: weightedCity, imageAlt: "Same city render with reduced speckles on the car and pavement.", caption: "Power-weighted light selection at 128 samples per pixel." },
      ],
    },
    {
      id: "wet-pavement",
      title: "Paint, Puddles, and Reflections",
      paragraphs: [
        "For the storefront scene, I give the paint and asphalt a diffuse base with a reflective coat. " +
          "Schlick's approximation changes how much that coat reflects based on the viewing angle. " +
          "Looking across the pavement at a shallow angle gives stronger reflections of the lights and storefront than looking straight down at it.",
        "I use a smooth coverage mask to fade between wet and dry pavement, then add small wave slopes to the reflection normal. " +
          "This changes the reflected ray directions and breaks up the headlights and sign into ripples. " +
          "The ray still starts above the geometric surface so changing the normal does not place its origin inside the ground.",
        "The sign lettering is built from grids of emitting quads. " +
        "Its warm colors reach the car and water through the same lighting and reflection paths as the other sources. " +
        "That cover uses a 1728 by 2160 image and 2,048 samples per pixel. " +
        "Doubling both image dimensions and doubling the sample count means eight times as many camera paths. " +
        "That pass took about 878 seconds of CUDA kernel time on the RTX 3060 Ti. " +
        "The image below is an earlier 1,024-sample storefront render showing the softened puddle edges and broken reflections.",
      ],
      images: [{ image: wetStreet, imageAlt: "Violet Octane outside a neon storefront with headlight reflections rippling across wet pavement.", caption: "Soft puddle transitions and rippled reflections at 1,024 samples per pixel." }],
    },
  ],
};

export const rayImageDimensions = new Map([
  [cover, { width: 1728, height: 2160 }],
  [sphere, { width: 256, height: 144 }],
  [litSpheres, { width: 256, height: 144 }],
  [glossy, { width: 960, height: 540 }],
  [lineup, { width: 960, height: 540 }],
  [lens, { width: 960, height: 540 }],
  [room, { width: 960, height: 540 }],
  [directRoom, { width: 960, height: 540 }],
  [mirrors, { width: 960, height: 540 }],
  [box, { width: 960, height: 540 }],
  [bvh, { width: 960, height: 540 }],
  [roadLow, { width: 960, height: 540 }],
  [roadHigh, { width: 960, height: 540 }],
  [uniformCity, { width: 960, height: 540 }],
  [weightedCity, { width: 960, height: 540 }],
  [wetStreet, { width: 864, height: 1080 }],
]);
