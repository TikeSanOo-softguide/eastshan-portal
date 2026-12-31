import * as THREE from 'three';

/**
 * Adaptive 3D curved gallery hall for the public photo gallery.
 * Geometry and camera model follow the "Haunted Hall" corridor idea, adapted
 * to the portal navy/gold palette and the existing local gallery photos.
 */

const R = 18;
const RIN = 12.2;
const H = 7.35;
const PY = 2.18;
const PW = 1.92;
const PH = (PW * 3) / 4;
const STEP = (Math.PI * 2) / 36;
const OUTER_COUNT = 40;
const INNER_COUNT = 28;
const OUTER_RADIUS = 17.98;
const INNER_RADIUS = 12.22;

export const GALLERY_HALL_BG = '#102846';
const BG = GALLERY_HALL_BG;
const GOLD = '#c4a56c';
const IVORY = '#F3EBDD';
const INK = '#F7F1E6';

const SMALL_QUERY =
    '(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)';

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function easeQuarticOut(t) {
    const u = 1 - t;
    return 1 - u * u * u * u;
}

function easeQuadOut(t) {
    const u = 1 - t;
    return 1 - u * u;
}

function easeCubicOut(t) {
    const u = 1 - t;
    return 1 - u * u * u;
}

function easeExpoOut(t) {
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function nearestAngle(angle, reference) {
    let next = angle;

    while (next - reference > Math.PI) {
        next -= Math.PI * 2;
    }

    while (next - reference < -Math.PI) {
        next += Math.PI * 2;
    }

    return next;
}

function canvas(width, height) {
    const element = document.createElement('canvas');
    element.width = width;
    element.height = height;

    return element;
}

function verticalGradientTexture(stops) {
    const element = canvas(4, 256);
    const ctx = element.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);

    stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 4, 256);

    const texture = new THREE.CanvasTexture(element);
    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;
}

function floorTexture() {
    const element = canvas(1024, 1024);
    const ctx = element.getContext('2d');
    const gradient = ctx.createRadialGradient(
        512,
        512,
        (512 * RIN) / R,
        512,
        512,
        512,
    );

    gradient.addColorStop(0, '#16345A');
    gradient.addColorStop(0.55, '#1C3F6B');
    gradient.addColorStop(1, '#122C4E');
    ctx.fillStyle = '#122C4E';
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(512, 512, 512, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(element);
    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;
}

function haloTexture() {
    const element = canvas(256, 512);
    const ctx = element.getContext('2d');

    ctx.save();
    ctx.translate(128, 186);
    ctx.scale(1, 1.3);

    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 128);
    gradient.addColorStop(0, 'rgba(255,196,120,0.95)');
    gradient.addColorStop(0.32, 'rgba(255,196,120,0.59)');
    gradient.addColorStop(0.66, 'rgba(255,196,120,0.19)');
    gradient.addColorStop(1, 'rgba(255,196,120,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createLinearGradient(0, 0, 0, 512);
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(0.4, 'rgba(0,0,0,1)');
    mask.addColorStop(0.7, 'rgba(0,0,0,0.16)');
    mask.addColorStop(0.9, 'rgba(0,0,0,0)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, 256, 512);
    ctx.globalCompositeOperation = 'source-over';

    const texture = new THREE.CanvasTexture(element);
    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;
}

function shadowTexture() {
    const element = canvas(256, 256);
    const ctx = element.getContext('2d');
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);

    gradient.addColorStop(0, 'rgba(0,0,0,0.5)');
    gradient.addColorStop(0.25, 'rgba(0,0,0,0.5)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(element);
    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;
}

function fitFont(ctx, text, weight, startSize, maxWidth, family) {
    let size = startSize;

    do {
        ctx.font = `${weight} ${size}px ${family}`;
        if (ctx.measureText(text).width <= maxWidth || size <= 26) {
            break;
        }
        size -= 2;
    } while (size > 26);
}

function labelTexture(item, anisotropy) {
    const element = canvas(640, 260);
    const ctx = element.getContext('2d');
    const serif =
        '"Playfair Display", "Noto Sans Myanmar", "Noto Sans SC", Georgia, serif';

    ctx.clearRect(0, 0, 640, 260);
    ctx.textBaseline = 'alphabetic';

    fitFont(ctx, item.title, '500', 52, 580, serif);
    ctx.fillStyle = INK;
    ctx.fillText(item.title, 30, 148);

    ctx.strokeStyle = 'rgba(196,165,108,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 178);
    ctx.lineTo(76, 178);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(element);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;

    return texture;
}

function bentHaloGeometry(width, height, radius, sign) {
    const geometry = new THREE.PlaneGeometry(width, height, 32, 1);
    const position = geometry.attributes.position;

    for (let index = 0; index < position.count; index += 1) {
        const x = position.getX(index);
        const sag = radius - Math.sqrt(Math.max(0, radius * radius - x * x));

        position.setZ(index, sign * sag);
    }

    position.needsUpdate = true;
    geometry.computeVertexNormals();

    return geometry;
}

export function createGalleryHall({
    canvas: canvasElement,
    container,
    items,
    pillElement,
    reducedMotion = false,
    onOpen,
    onReady,
    onUnavailable,
}) {
    const renderer = new THREE.WebGLRenderer({
        canvas: canvasElement,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.Fog(BG, 10, 46);

    const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100);

    // Basic lights are kept for parity with the reference scene; the room
    // uses MeshBasicMaterial so the gradients drive the lighting.
    scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55));
    scene.add(new THREE.AmbientLight(0xfff6e6, 0.55));

    const geometries = [];
    const materials = [];
    const textures = [];
    let destroyed = false;
    let ready = false;
    let framesBuilt = false;
    let animationFrame = 0;
    let lastTime = performance.now();
    let lastPose = {
        th: 0,
        r: 15.6,
        yaw: -0.3,
        y: 2.12,
        pitch: -0.08,
    };
    let theta = 0;
    let targetTheta = 0;
    let focus = null;
    let glide = null;
    let hovered = null;
    let dragging = false;
    let dragMoved = false;
    let pointerId = null;
    let pointerStart = { x: 0, y: 0 };
    let lastPointer = null;
    let startTargetTheta = 0;
    let introStart = null;
    let small = false;

    const smallQuery = window.matchMedia(SMALL_QUERY);
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const printMeshes = [];
    const tempTarget = new THREE.Vector3();

    function buildRoom() {
        const outerTex = verticalGradientTexture([
            [0, '#16345A'],
            [0.22, '#1E4474'],
            [0.58, '#1A3C68'],
            [0.86, '#16345A'],
            [1, '#102846'],
        ]);
        const innerTex = verticalGradientTexture([
            [0, '#143056'],
            [0.32, '#1C4070'],
            [0.78, '#183860'],
            [1, '#102846'],
        ]);
        const floorTex = floorTexture();
        textures.push(outerTex, innerTex, floorTex);

        const outerGeo = new THREE.CylinderGeometry(R, R, H, 160, 1, true);
        const innerGeo = new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true);
        const floorGeo = new THREE.CircleGeometry(R, 160);
        const ceilingGeo = new THREE.CircleGeometry(R, 160);
        geometries.push(outerGeo, innerGeo, floorGeo, ceilingGeo);

        const outerMat = new THREE.MeshBasicMaterial({
            map: outerTex,
            side: THREE.BackSide,
        });
        const innerMat = new THREE.MeshBasicMaterial({
            map: innerTex,
            side: THREE.FrontSide,
        });
        const floorMat = new THREE.MeshBasicMaterial({ map: floorTex });
        const ceilingMat = new THREE.MeshBasicMaterial({
            color: '#0E2746',
            side: THREE.BackSide,
        });
        materials.push(outerMat, innerMat, floorMat, ceilingMat);

        const outerWall = new THREE.Mesh(outerGeo, outerMat);
        outerWall.position.y = H / 2;
        scene.add(outerWall);

        const innerWall = new THREE.Mesh(innerGeo, innerMat);
        innerWall.position.y = H / 2;
        scene.add(innerWall);

        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        scene.add(floor);

        const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
        ceiling.rotation.x = -Math.PI / 2;
        ceiling.position.y = H;
        scene.add(ceiling);
    }

    function walkConfig() {
        return small
            ? { r: 15.4, yaw: -0.42, y: 2.08, pitch: -0.08 }
            : { r: 15.6, yaw: -0.3, y: 2.12, pitch: -0.08 };
    }

    function walkOffset() {
        return small ? 0.14 + 0.9 * STEP : 0.14;
    }

    function focusPose(angle, wall) {
        const distance = small ? 2.95 : 2.82;

        if (wall === 'outer') {
            return {
                th: angle,
                r: R - distance,
                yaw: Math.PI / 2,
                y: small ? PY - 0.92 : PY - 0.38,
                pitch: 0,
            };
        }

        return {
            th: angle,
            r: RIN + distance,
            yaw: -Math.PI / 2,
            y: small ? PY - 0.92 : PY - 0.38,
            pitch: 0,
        };
    }

    function walkingPose(angle, introK = 0) {
        const config = walkConfig();

        return {
            th: angle + 0.16 * introK,
            r: config.r - 0.35 * introK,
            yaw: config.yaw,
            y: config.y,
            pitch: config.pitch,
        };
    }

    function currentIntroK(now) {
        if (reducedMotion) {
            return 0;
        }

        if (introStart === null) {
            return 1;
        }

        const t = clamp((now - introStart) / 1400, 0, 1);

        return 1 - easeExpoOut(t);
    }

    function applyPose(pose) {
        const sin = Math.sin(pose.th);
        const cos = Math.cos(pose.th);

        camera.position.set(pose.r * cos, pose.y, pose.r * sin);

        const forwardX = sin;
        const forwardZ = -cos;
        const normalX = cos;
        const normalZ = sin;
        const dirX =
            Math.cos(pose.yaw) * forwardX + Math.sin(pose.yaw) * normalX;
        const dirZ =
            Math.cos(pose.yaw) * forwardZ + Math.sin(pose.yaw) * normalZ;

        tempTarget.set(
            camera.position.x + dirX,
            pose.y + pose.pitch,
            camera.position.z + dirZ,
        );
        camera.lookAt(tempTarget);
    }

    function setPill(visible, x = 0, y = 0) {
        if (!pillElement) {
            return;
        }

        if (!visible) {
            pillElement.style.opacity = '0';
            return;
        }

        pillElement.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
        pillElement.style.opacity = '1';
    }

    function updatePillFromHover(clientX, clientY) {
        if (!pillElement) {
            return;
        }

        if (glide) {
            setPill(false);
            return;
        }

        const rect = container.getBoundingClientRect();

        if (focus && small && !dragging) {
            setPill(true, rect.width * 0.5, rect.height * 0.55);
            return;
        }

        if (focus && hovered === focus.mesh && !dragging) {
            setPill(true, clientX - rect.left, clientY - rect.top);
            return;
        }

        setPill(false);
    }

    function setCanvasCursor(mode) {
        canvasElement.style.cursor = mode;
    }

    function updateHover(clientX, clientY) {
        const rect = container.getBoundingClientRect();

        if (rect.width <= 0 || rect.height <= 0) {
            return;
        }

        pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        scene.updateMatrixWorld();
        const hits = raycaster.intersectObjects(printMeshes, false);
        hovered = hits.length > 0 ? hits[0].object : null;

        if (dragging) {
            setCanvasCursor('grabbing');
        } else if (hovered) {
            setCanvasCursor('pointer');
        } else {
            setCanvasCursor(focus ? 'default' : 'grab');
        }

        updatePillFromHover(clientX, clientY);
    }

    function clearHover() {
        hovered = null;
        setCanvasCursor(focus ? 'default' : 'grab');
        setPill(false);
    }

    function pickAt(clientX, clientY) {
        const rect = container.getBoundingClientRect();

        pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        scene.updateMatrixWorld();
        const hits = raycaster.intersectObjects(printMeshes, false);

        return hits.length > 0 ? hits[0].object : null;
    }

    function startGlide(endPose, kind) {
        const duration = reducedMotion ? 0 : 950;
        const startPose = { ...lastPose };

        theta = endPose.th;
        glide = {
            start: startPose,
            end: { ...endPose },
            startTime: performance.now(),
            duration,
            kind,
        };
        setPill(false);
    }

    function startFocusGlide(mesh) {
        if (!mesh) {
            return;
        }

        const angle = nearestAngle(mesh.userData.angle, theta);
        const endPose = focusPose(angle, mesh.userData.wall);

        focus = {
            mesh,
            item: mesh.userData.item,
            wall: mesh.userData.wall,
            angle,
        };
        startGlide(endPose, 'focus');
    }

    function stepBack() {
        if (!focus || glide) {
            return;
        }

        const endTheta = theta + walkOffset();
        const config = walkConfig();
        const endPose = {
            th: endTheta,
            r: config.r,
            yaw: config.yaw,
            y: config.y,
            pitch: config.pitch,
        };

        focus = null;
        hovered = null;
        setPill(false);
        startGlide(endPose, 'walk');
    }

    function stepBy(direction) {
        if (focus) {
            stepBack();
            return;
        }

        if (glide) {
            return;
        }

        const offset = walkOffset();
        targetTheta =
            (Math.round((targetTheta - offset) / STEP) - direction) * STEP +
            offset;
    }

    function handleClick(clientX, clientY) {
        if (glide) {
            return;
        }

        const mesh = pickAt(clientX, clientY);

        if (focus) {
            if (mesh === focus.mesh) {
                onOpen?.(focus.item);
                return;
            }

            if (mesh) {
                startFocusGlide(mesh);
                return;
            }

            stepBack();
            return;
        }

        if (mesh) {
            startFocusGlide(mesh);
        }
    }

    function onWheel(event) {
        event.preventDefault();

        if (glide) {
            return;
        }

        if (focus) {
            stepBack();
            return;
        }

        const delta = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY;
        targetTheta += -delta * 0.0016;
    }

    function onPointerDown(event) {
        if (glide) {
            return;
        }

        if (event.button !== undefined && event.button !== 0) {
            return;
        }

        if (event.target.closest('button, a')) {
            return;
        }

        pointerId = event.pointerId;
        pointerStart = { x: event.clientX, y: event.clientY };
        lastPointer = { x: event.clientX, y: event.clientY };
        startTargetTheta = targetTheta;
        dragging = true;
        dragMoved = false;
        updateHover(event.clientX, event.clientY);

        try {
            container.setPointerCapture(pointerId);
        } catch {
            // Pointer capture can fail on synthetic events; drag still works.
        }
    }

    function onPointerMove(event) {
        lastPointer = { x: event.clientX, y: event.clientY };

        if (dragging && event.pointerId === pointerId) {
            const dx = event.clientX - pointerStart.x;
            const dy = event.clientY - pointerStart.y;

            if (!dragMoved && Math.hypot(dx, dy) > 6) {
                dragMoved = true;

                if (focus) {
                    dragging = false;
                    dragMoved = false;

                    try {
                        container.releasePointerCapture(pointerId);
                    } catch {
                        // ignore
                    }

                    pointerId = null;
                    setPill(false);
                    setCanvasCursor('grab');
                    stepBack();
                    return;
                }
            }

            if (dragMoved) {
                const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;

                targetTheta =
                    startTargetTheta + delta * (small ? 0.0042 : 0.0022);
                setPill(false);
                setCanvasCursor('grabbing');
                return;
            }
        }

        updateHover(event.clientX, event.clientY);
    }

    function endPointer(event, cancelled = false) {
        if (pointerId === null || event.pointerId !== pointerId) {
            return;
        }

        const wasMoved = dragMoved;

        dragging = false;
        dragMoved = false;

        try {
            container.releasePointerCapture(pointerId);
        } catch {
            // ignore
        }

        pointerId = null;

        if (cancelled) {
            updateHover(event.clientX, event.clientY);
            return;
        }

        if (wasMoved) {
            updateHover(event.clientX, event.clientY);
            return;
        }

        handleClick(event.clientX, event.clientY);
        updateHover(event.clientX, event.clientY);
    }

    function onPointerDownBound(event) {
        onPointerDown(event);
    }

    function onPointerMoveBound(event) {
        onPointerMove(event);
    }

    function onPointerUpBound(event) {
        endPointer(event, false);
    }

    function onPointerCancelBound(event) {
        endPointer(event, true);
    }

    function onPointerLeave() {
        if (!dragging) {
            lastPointer = null;
            clearHover();
        }
    }

    function onKeyDown(event) {
        const target = event.target;
        const tag = target?.tagName?.toLowerCase();

        if (
            tag === 'input' ||
            tag === 'textarea' ||
            tag === 'select' ||
            target?.isContentEditable
        ) {
            return;
        }

        if (target?.closest?.('button, a, [role="button"], summary')) {
            if (event.key === 'Escape' && focus && !glide) {
                stepBack();
            }
            return;
        }

        if (event.key === 'Escape') {
            if (focus && !glide) {
                stepBack();
            }
            return;
        }

        if (event.key === 'Enter' && focus && !glide) {
            onOpen?.(focus.item);
            return;
        }

        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            event.preventDefault();
            stepBy(1);
            return;
        }

        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            event.preventDefault();
            stepBy(-1);
        }
    }

    function resize() {
        const rect = container.getBoundingClientRect();
        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.fov = width >= height ? 56 : 70;
        camera.updateProjectionMatrix();

        const nextSmall = smallQuery.matches;
        if (nextSmall !== small) {
            small = nextSmall;
        }
    }

    function buildFrames(loadedItems) {
        if (destroyed || framesBuilt) {
            return;
        }

        framesBuilt = true;
        const anisotropy = renderer.capabilities.getMaxAnisotropy();

        const halo = haloTexture();
        const shadow = shadowTexture();
        textures.push(halo, shadow);

        const haloMat = new THREE.MeshBasicMaterial({
            map: halo,
            transparent: true,
            depthWrite: false,
        });
        const shadowMat = new THREE.MeshBasicMaterial({
            map: shadow,
            transparent: true,
            depthWrite: false,
        });
        const frameMat = new THREE.MeshBasicMaterial({ color: IVORY });
        const goldMat = new THREE.MeshBasicMaterial({ color: GOLD });
        const matteMat = new THREE.MeshBasicMaterial({ color: '#E7DCC8' });
        materials.push(haloMat, shadowMat, frameMat, goldMat, matteMat);

        const printGeo = new THREE.PlaneGeometry(PW, PH);
        const labelGeo = new THREE.PlaneGeometry(1.08, (1.08 * 260) / 640);
        const shadowGeo = new THREE.PlaneGeometry(PW * 1.28, PH * 1.22);
        const frameGeo = new THREE.BoxGeometry(PW + 0.22, PH + 0.22, 0.07);
        const goldGeo = new THREE.BoxGeometry(PW + 0.13, PH + 0.13, 0.02);
        const matteGeo = new THREE.PlaneGeometry(PW + 0.08, PH + 0.08);
        geometries.push(goldGeo, matteGeo);
        const haloOuterGeo = bentHaloGeometry(
            1.75 * PW,
            1.6 * PH,
            OUTER_RADIUS,
            1,
        );
        const haloInnerGeo = bentHaloGeometry(
            1.75 * PW,
            1.6 * PH,
            INNER_RADIUS,
            -1,
        );
        geometries.push(
            printGeo,
            labelGeo,
            shadowGeo,
            frameGeo,
            haloOuterGeo,
            haloInnerGeo,
        );

        const itemAssets = loadedItems.map((loaded) => {
            const printMat = new THREE.MeshBasicMaterial({
                map: loaded.texture,
            });
            const labelTex = labelTexture(loaded.item, anisotropy);
            textures.push(labelTex);
            const labelMat = new THREE.MeshBasicMaterial({
                map: labelTex,
                transparent: true,
                depthWrite: false,
            });
            materials.push(printMat, labelMat);

            return {
                item: loaded.item,
                printMat,
                labelMat,
            };
        });

        const addFrame = (itemIndex, wall, angle) => {
            const asset = itemAssets[itemIndex % itemAssets.length];
            const isOuter = wall === 'outer';
            const radius = isOuter ? OUTER_RADIUS : INNER_RADIUS;
            const group = new THREE.Group();
            const x = Math.cos(angle);
            const z = Math.sin(angle);

            group.position.set(radius * x, 0, radius * z);

            if (isOuter) {
                group.lookAt(0, 0, 0);
            } else {
                group.lookAt(radius * 2 * x, 0, radius * 2 * z);
            }

            const haloMesh = new THREE.Mesh(
                isOuter ? haloOuterGeo : haloInnerGeo,
                haloMat,
            );
            haloMesh.position.set(0, PY + 0.276 * PH, 0.005);
            haloMesh.renderOrder = 1;
            group.add(haloMesh);

            const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
            shadowMesh.position.set(0.05, PY - 0.06, 0.01);
            shadowMesh.renderOrder = 2;
            group.add(shadowMesh);

            const frameMesh = new THREE.Mesh(frameGeo, frameMat);
            frameMesh.position.set(0, PY, 0.036);
            group.add(frameMesh);

            const goldMesh = new THREE.Mesh(goldGeo, goldMat);
            goldMesh.position.set(0, PY, 0.068);
            group.add(goldMesh);

            const matteMesh = new THREE.Mesh(matteGeo, matteMat);
            matteMesh.position.set(0, PY, 0.08);
            group.add(matteMesh);

            const printMesh = new THREE.Mesh(printGeo, asset.printMat);
            printMesh.position.set(0, PY, 0.082);
            printMesh.userData = {
                item: asset.item,
                wall,
                angle,
                mesh: printMesh,
            };
            group.add(printMesh);
            printMeshes.push(printMesh);

            const labelMesh = new THREE.Mesh(labelGeo, asset.labelMat);
            labelMesh.position.set(-PW / 2 + 0.54, PY - PH / 2 - 0.48, 0.02);
            labelMesh.renderOrder = 3;
            group.add(labelMesh);

            scene.add(group);
        };

        const count = itemAssets.length;

        for (let s = 0; s < OUTER_COUNT; s += 1) {
            addFrame(s % count, 'outer', (s * Math.PI * 2) / OUTER_COUNT);
        }

        for (let k = 0; k < INNER_COUNT; k += 1) {
            addFrame(
                (k + 4) % count,
                'inner',
                ((k + 0.5) * Math.PI * 2) / INNER_COUNT,
            );
        }
    }

    function finishReady() {
        if (ready || destroyed) {
            return;
        }

        ready = true;

        if (!reducedMotion) {
            introStart = performance.now();
        } else {
            introStart = 0;
        }

        onReady?.();
    }

    buildRoom();
    resize();
    small = smallQuery.matches;
    theta = walkOffset();
    targetTheta = theta;
    lastPose = walkingPose(theta, reducedMotion ? 0 : 1);

    canvasElement.addEventListener('pointerdown', onPointerDownBound);
    container.addEventListener('pointermove', onPointerMoveBound);
    container.addEventListener('pointerup', onPointerUpBound);
    container.addEventListener('pointercancel', onPointerCancelBound);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    smallQuery.addEventListener?.('change', resize);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    window.addEventListener('resize', resize);

    const loader = new THREE.TextureLoader();
    const anisotropy = renderer.capabilities.getMaxAnisotropy();
    const readyFailsafe = window.setTimeout(finishReady, 4000);

    const fontsReady = document.fonts?.ready
        ? Promise.race([
              document.fonts.ready,
              new Promise((resolve) => window.setTimeout(resolve, 1500)),
          ])
        : Promise.resolve();

    Promise.all([
        Promise.all(
            items.map(async (item) => {
                try {
                    const texture = await loader.loadAsync(item.src);

                    if (destroyed) {
                        texture.dispose();
                        return null;
                    }

                    texture.colorSpace = THREE.SRGBColorSpace;
                    texture.anisotropy = anisotropy;
                    texture.wrapS = THREE.ClampToEdgeWrapping;
                    texture.wrapT = THREE.ClampToEdgeWrapping;

                    const image = texture.image;
                    const imgAspect =
                        (image?.width || item.width || 4) /
                        (image?.height || item.height || 3);
                    const frameAspect = PW / PH;

                    if (imgAspect > frameAspect) {
                        texture.repeat.set(frameAspect / imgAspect, 1);
                        texture.offset.set((1 - texture.repeat.x) / 2, 0);
                    } else {
                        texture.repeat.set(1, imgAspect / frameAspect);
                        texture.offset.set(0, (1 - texture.repeat.y) / 2);
                    }

                    texture.needsUpdate = true;
                    textures.push(texture);

                    return { item, texture };
                } catch {
                    return null;
                }
            }),
        ),
        fontsReady,
    ])
        .then(([loaded]) => {
            if (destroyed) {
                return;
            }

            const valid = loaded.filter(Boolean);

            if (valid.length === 0) {
                window.clearTimeout(readyFailsafe);
                onUnavailable?.();
                return;
            }

            buildFrames(valid);
            finishReady();
        })
        .catch(() => {
            if (!destroyed) {
                window.clearTimeout(readyFailsafe);
                onUnavailable?.();
            }
        });

    function frameLoop(now) {
        if (destroyed) {
            return;
        }

        animationFrame = requestAnimationFrame(frameLoop);

        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        let pose;
        let glideEnded = false;

        if (glide) {
            const t =
                glide.duration <= 0
                    ? 1
                    : clamp((now - glide.startTime) / glide.duration, 0, 1);
            const start = glide.start;
            const end = glide.end;

            pose = {
                th: start.th + (end.th - start.th) * easeQuarticOut(t),
                yaw: start.yaw + (end.yaw - start.yaw) * easeQuadOut(t),
                r: start.r + (end.r - start.r) * easeCubicOut(t),
                y: start.y + (end.y - start.y) * easeCubicOut(t),
                pitch:
                    start.pitch + (end.pitch - start.pitch) * easeCubicOut(t),
            };

            if (t >= 1) {
                glide = null;
                theta = end.th;
                targetTheta = end.th;
                glideEnded = true;
            }
        } else if (focus) {
            pose = focusPose(focus.angle, focus.wall);
        } else {
            if (reducedMotion) {
                theta = targetTheta;
            } else {
                const follow = 1 - Math.exp(-dt / 0.36);
                theta += (targetTheta - theta) * follow;
            }

            pose = walkingPose(theta, currentIntroK(now));
        }

        applyPose(pose);
        lastPose = pose;

        if (glideEnded) {
            if (lastPointer) {
                updateHover(lastPointer.x, lastPointer.y);
            } else if (focus && small) {
                hovered = null;
                setCanvasCursor('default');
                updatePillFromHover(0, 0);
            } else {
                clearHover();
            }
        }

        renderer.render(scene, camera);
    }

    animationFrame = requestAnimationFrame(frameLoop);

    return {
        step(direction) {
            stepBy(direction);
        },
        back() {
            stepBack();
        },
        destroy() {
            if (destroyed) {
                return;
            }

            destroyed = true;
            window.clearTimeout(readyFailsafe);
            cancelAnimationFrame(animationFrame);
            resizeObserver.disconnect();
            window.removeEventListener('resize', resize);
            window.removeEventListener('keydown', onKeyDown);
            smallQuery.removeEventListener?.('change', resize);
            canvasElement.removeEventListener(
                'pointerdown',
                onPointerDownBound,
            );
            container.removeEventListener('pointermove', onPointerMoveBound);
            container.removeEventListener('pointerup', onPointerUpBound);
            container.removeEventListener(
                'pointercancel',
                onPointerCancelBound,
            );
            container.removeEventListener('pointerleave', onPointerLeave);
            container.removeEventListener('wheel', onWheel);

            geometries.forEach((geometry) => geometry.dispose());
            materials.forEach((material) => material.dispose());
            textures.forEach((texture) => texture.dispose());
            scene.clear();
            renderer.dispose();

            if (pillElement) {
                pillElement.style.opacity = '0';
            }
        },
    };
}
