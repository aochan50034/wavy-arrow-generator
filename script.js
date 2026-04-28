// デフォルト設定
const config = {
    svgWidth: 800,
    svgHeight: 240,
    amplitude: 40,
    frequency: 4,
    lineWidth: 8,
    color: '#000000',
    arrowHeadSize: 20,
    showArrow: true
};

// DOM要素の取得
const amplitudeSlider = document.getElementById('amplitude');
const frequencySlider = document.getElementById('frequency');
const lineWidthSlider = document.getElementById('lineWidth');
const colorPicker = document.getElementById('color');
const arrowSizeSlider = document.getElementById('arrowSize');
const showArrowCheckbox = document.getElementById('showArrow');
const previewSVG = document.getElementById('previewSVG');
const downloadPNGBtn = document.getElementById('downloadPNG');
const downloadSVGBtn = document.getElementById('downloadSVG');
const amplitudeValue = document.getElementById('amplitudeValue');
const frequencyValue = document.getElementById('frequencyValue');
const lineWidthValue = document.getElementById('lineWidthValue');
const arrowSizeValue = document.getElementById('arrowSizeValue');

// 波線矢印のSVGパスを生成する関数
function generateWavyArrowPath() {
    const amplitude = config.amplitude;
    const frequency = config.frequency;
    const centerY = config.svgHeight / 2;
    const startX = 40;
    
    // 矢印がある場合は終端を矢印の根元に、ない場合は端まで伸ばす
    const horizontalLineLength = config.showArrow ? config.arrowHeadSize : 0;
    const waveEndX = config.svgWidth - horizontalLineLength - 20;
    
    // パスポイントを生成
    const points = [];
    const step = 2;
    
    for (let x = startX; x <= waveEndX; x += step) {
        const normalizedX = (x - startX) / (waveEndX - startX);
        const y = centerY + amplitude * Math.sin(normalizedX * frequency * Math.PI * 2);
        points.push([x, y]);
    }
    
    // パスコマンドを生成
    let pathData = `M ${points[0][0]} ${points[0][1]}`;
    
    // スムーズな曲線を生成（Catmull-Rom spline）
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i === 0 ? 0 : i - 1];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2] || points[points.length - 1];
        
        // Catmull-Romの制御点を計算
        const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
        const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
        const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
        const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
        
        pathData += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2[0]} ${p2[1]}`;
    }
    
    // 矢印がある場合、最後の終端を水平線にする
    if (config.showArrow) {
        const finalX = waveEndX + horizontalLineLength;
        pathData += ` L ${finalX} ${centerY}`;
    }
    
    return { pathData, waveEndX, centerY, finalX: config.showArrow ? waveEndX + horizontalLineLength : waveEndX };
}

// 矢印ヘッドのポリゴンを生成する関数
function generateArrowHead(tipX, tipY) {
    const size = config.arrowHeadSize;
    const baseX = tipX - size;
    
    // 矢印ヘッド：三角形（真横を向く）
    const points = [
        [tipX, tipY],                    // 先端
        [baseX, tipY - size / 2],        // 上の点
        [baseX, tipY + size / 2]         // 下の点
    ];
    
    return points.map(p => p.join(',')).join(' ');
}

// SVGを生成してプレビューに描画する関数
function updatePreview() {
    previewSVG.innerHTML = '';
    
    const { pathData, centerY, finalX } = generateWavyArrowPath();
    
    // 波線を描画
    const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathElement.setAttribute('d', pathData);
    pathElement.setAttribute('fill', 'none');
    pathElement.setAttribute('stroke', config.color);
    pathElement.setAttribute('stroke-width', config.lineWidth);
    pathElement.setAttribute('stroke-linecap', 'round');
    pathElement.setAttribute('stroke-linejoin', 'round');
    previewSVG.appendChild(pathElement);
    
    // 矢印ヘッドを描画（矢印表示が有効な場合）
    if (config.showArrow) {
        const arrowHeadPoints = generateArrowHead(finalX + config.arrowHeadSize / 2, centerY);
        const polygonElement = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        polygonElement.setAttribute('points', arrowHeadPoints);
        polygonElement.setAttribute('fill', config.color);
        previewSVG.appendChild(polygonElement);
    }
}

// SVGを文字列として取得する関数
function getSVGString() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${config.svgWidth} ${config.svgHeight}`);
    svg.setAttribute('width', config.svgWidth);
    svg.setAttribute('height', config.svgHeight);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    
    const { pathData, centerY, finalX } = generateWavyArrowPath();
    
    // 波線
    const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathElement.setAttribute('d', pathData);
    pathElement.setAttribute('fill', 'none');
    pathElement.setAttribute('stroke', config.color);
    pathElement.setAttribute('stroke-width', config.lineWidth);
    pathElement.setAttribute('stroke-linecap', 'round');
    pathElement.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(pathElement);
    
    // 矢印ヘッド（表示が有効な場合）
    if (config.showArrow) {
        const arrowHeadPoints = generateArrowHead(finalX + config.arrowHeadSize / 2, centerY);
        const polygonElement = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        polygonElement.setAttribute('points', arrowHeadPoints);
        polygonElement.setAttribute('fill', config.color);
        svg.appendChild(polygonElement);
    }
    
    return new XMLSerializer().serializeToString(svg);
}

// PNGとしてダウンロード
function downloadPNG() {
    const svgString = getSVGString();
    const canvas = document.createElement('canvas');
    canvas.width = config.svgWidth;
    canvas.height = config.svgHeight;
    
    const ctx = canvas.getContext('2d');
    // 背景を透明にするため、何もしない（デフォルトで透明）
    
    const img = new Image();
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    
    img.onload = function() {
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        
        canvas.toBlob(function(pngBlob) {
            const pngUrl = URL.createObjectURL(pngBlob);
            const link = document.createElement('a');
            link.href = pngUrl;
            link.download = 'wavy-arrow.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(pngUrl);
        });
    };
    
    img.src = url;
}

// SVGとしてダウンロード
function downloadSVG() {
    const svgString = getSVGString();
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wavy-arrow.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// イベントリスナー
amplitudeSlider.addEventListener('input', (e) => {
    config.amplitude = parseFloat(e.target.value);
    amplitudeValue.textContent = config.amplitude;
    updatePreview();
});

frequencySlider.addEventListener('input', (e) => {
    config.frequency = parseFloat(e.target.value);
    frequencyValue.textContent = config.frequency;
    updatePreview();
});

lineWidthSlider.addEventListener('input', (e) => {
    config.lineWidth = parseFloat(e.target.value);
    lineWidthValue.textContent = config.lineWidth;
    updatePreview();
});

colorPicker.addEventListener('input', (e) => {
    config.color = e.target.value;
    updatePreview();
});

arrowSizeSlider.addEventListener('input', (e) => {
    config.arrowHeadSize = parseFloat(e.target.value);
    arrowSizeValue.textContent = config.arrowHeadSize;
    updatePreview();
});

showArrowCheckbox.addEventListener('change', (e) => {
    config.showArrow = e.target.checked;
    updatePreview();
});

downloadPNGBtn.addEventListener('click', downloadPNG);
downloadSVGBtn.addEventListener('click', downloadSVG);

// 初期プレビューを表示
updatePreview();
