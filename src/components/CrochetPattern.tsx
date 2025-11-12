import React from 'react';
import { Category } from '../types';
import { getPattern, Pattern } from '../patterns';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Import images statically so Parcel can bundle them
const STEP_IMAGES: Record<string, string> = {
    'human_torso_mail.jpg': new URL('../assets/human_torso_mail.jpg', import.meta.url).toString(),
    'human_full_beard.jpg': new URL('../assets/human_full_beard.jpg', import.meta.url).toString(),
    'sword.png': new URL('../assets/sword.png', import.meta.url).toString(),
};

type Props = {
    categories: Category[];
    selectedOptions: Record<string, string>;
    characterName: string;
    onBack: () => void;
};

export default function CrochetPattern({ categories, selectedOptions, characterName, onBack }: Props) {
    // Build an array of pattern sections based on selected options
    const sections: Array<{ category: string; value: string; pattern: Pattern | null }> = categories.map(cat => {
        const sel = selectedOptions[cat.name];
        if (!sel) return { category: cat.name, value: '', pattern: null };
        const p = getPattern(cat.name, sel);
        return { category: cat.name, value: sel, pattern: p };
    });

    const handleDownloadPDF = async () => {
        const element = document.querySelector('.pattern-preview') as HTMLElement;
        if (!element) return;

        try {
            const canvas = await html2canvas(element, {
                scale: 1.5,
                useCORS: true,
                logging: false,
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.85);
            const pdf = new jsPDF('p', 'mm', 'a4');

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const margin = 10;
            const contentWidth = pdfWidth - (2 * margin);

            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = contentWidth / imgWidth;
            const scaledHeight = imgHeight * ratio;

            let yPosition = margin;
            let remainingHeight = scaledHeight;
            let sourceY = 0;

            while (remainingHeight > 0) {
                const pageContentHeight = pdfHeight - (2 * margin);
                const heightToAdd = Math.min(remainingHeight, pageContentHeight);

                // Calculate the source height in original image pixels
                const sourceHeight = heightToAdd / ratio;

                // Create a temporary canvas for this page's content
                const pageCanvas = document.createElement('canvas');
                pageCanvas.width = imgWidth;
                pageCanvas.height = sourceHeight;
                const pageCtx = pageCanvas.getContext('2d');

                if (pageCtx) {
                    pageCtx.drawImage(canvas, 0, sourceY, imgWidth, sourceHeight, 0, 0, imgWidth, sourceHeight);
                    const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.85);

                    pdf.addImage(pageImgData, 'JPEG', margin, yPosition, contentWidth, heightToAdd);
                }

                remainingHeight -= heightToAdd;
                sourceY += sourceHeight;

                if (remainingHeight > 0) {
                    pdf.addPage();
                    yPosition = margin;
                }
            }

            pdf.save(`${characterName || 'character'}-crochet-pattern.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF. Please try again.');
        }
    };

    // (combined plain-text pattern removed)

    return (
        <div className="crochet-pattern">
            <header className="app-header">
                <h1>Crochet Pattern: {characterName}</h1>
            </header>

            <div className="preview pattern-preview">
                <div className="warning-box">
                    <h3 className="warning-heading">⚠️ Pattern Testing Notice</h3>
                    <p>These patterns have not been thoroughly tested! If you find an issue, I'd love to hear from you.</p>
                    <p>You can contact me at: <a href="mailto:info@adventurersstitchbook.quest">info@adventurersstitchbook.quest</a></p>
                    <p>(Also: Sorry!)</p>
                </div>

                <div className="general-notes">
                    <h3 className="pattern-heading">Materials & Notes</h3>
                    <p>I use a <strong>2.5 mm hook</strong> and the <strong>cheapest 8/4 cotton yarn</strong> I can find.</p>
                    <p>The pattern does not define specific color choices - pick the yarn you have and colors you like!</p>
                    <h3 className="pattern-heading">Magnets</h3>
                    <p>I use magnets in these patterns for securing pieces together and allowing for adjustable positioning on the character and to allow for changing the equipment the character wields.</p>
                    <p>I'm using 4x1 mm disc magnets, available from various online retailers, but you can also just sew the pieces on.</p>
                    <p><strong>Safety warning:</strong> Using magnets means that these are not suitable as toys for small children!</p>
                </div>

                {sections.map((s) => (
                    <section key={s.category} className="pattern-section">
                        <h3 className="pattern-heading">{s.category}</h3>
                        {!s.value ? (
                            <div className="preview-empty">No selection</div>
                        ) : !s.pattern ? (
                            <div className="preview-empty">Pattern not available for '{s.value}'</div>
                        ) : (
                            <div className="pattern-content">
                                <div className="pattern-title">{s.pattern.title}</div>
                                {s.pattern.description && <div className="pattern-description">{s.pattern.description}</div>}
                                {s.pattern.stitches && s.pattern.stitches.length > 0 && (
                                    <ol className="pattern-steps">
                                        {s.pattern.stitches.map((st, i) => {
                                            const imageUrl = st.image ? STEP_IMAGES[st.image] : null;

                                            return (
                                                <li key={i} className="pattern-step" style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                                                    <span style={{ flex: 1 }}>{st.step}</span>
                                                    {imageUrl && (
                                                        <div className="step-image">
                                                            <img
                                                                src={imageUrl}
                                                                alt={`Step ${i + 1}`}
                                                                style={{ maxWidth: '300px', width: '100%' }}
                                                            />
                                                        </div>
                                                    )}
                                                    {st.image && !imageUrl && (
                                                        <div className="step-image-error" style={{ color: '#888', fontStyle: 'italic' }}>
                                                            (Image not found: {st.image})
                                                        </div>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ol>
                                )}
                                {s.pattern.notes && <div className="pattern-notes"><strong>Notes:</strong> {s.pattern.notes}</div>}
                            </div>
                        )}
                    </section>
                ))}
            </div>

            <div className="pattern-actions">
                <button onClick={onBack} className="generate-button">Back to Builder</button>
                <button onClick={handleDownloadPDF} className="generate-button" style={{ marginLeft: '1rem' }}>
                    Download PDF
                </button>
            </div>
        </div>
    );
}
