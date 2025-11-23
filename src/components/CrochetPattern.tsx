import React, { useState, useEffect } from 'react';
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
    const [keepAwake, setKeepAwake] = useState(false);
    const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
    const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());

    // Get the selected race for race-specific patterns
    const selectedRace = selectedOptions['Race'];

    // Toggle step completion
    const toggleStepCompletion = (stepId: string) => {
        setCompletedSteps(prev => {
            const newSet = new Set(prev);
            if (newSet.has(stepId)) {
                newSet.delete(stepId);
            } else {
                newSet.add(stepId);
            }
            return newSet;
        });
    };

    // Build an array of pattern sections based on selected options
    const sections: Array<{ category: string; value: string; pattern: Pattern | null }> = categories.map(cat => {
        const sel = selectedOptions[cat.name];
        if (!sel) return { category: cat.name, value: '', pattern: null };
        const p = getPattern(cat.name, sel, selectedRace);
        return { category: cat.name, value: sel, pattern: p };
    });

    // Handle wake lock
    useEffect(() => {
        const requestWakeLock = async () => {
            try {
                if ('wakeLock' in navigator && keepAwake) {
                    const lock = await navigator.wakeLock.request('screen');
                    setWakeLock(lock);
                    console.log('Screen Wake Lock activated');
                }
            } catch (err) {
                console.error('Wake Lock error:', err);
            }
        };

        const releaseWakeLock = async () => {
            if (wakeLock) {
                await wakeLock.release();
                setWakeLock(null);
                console.log('Screen Wake Lock released');
            }
        };

        if (keepAwake) {
            requestWakeLock();
        } else {
            releaseWakeLock();
        }

        // Cleanup on unmount
        return () => {
            releaseWakeLock();
        };
    }, [keepAwake]);

    const handleDownloadPDF = async () => {
        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const margin = 15;
            const contentWidth = pageWidth - (2 * margin);
            let yPosition = margin;

            // Helper to add new page if needed
            const checkAddPage = (requiredSpace: number) => {
                if (yPosition + requiredSpace > pageHeight - margin) {
                    pdf.addPage();
                    yPosition = margin;
                }
            };

            // Title
            pdf.setFontSize(18);
            pdf.setFont('helvetica', 'bold');
            pdf.text(`Crochet Pattern: ${characterName}`, margin, yPosition);
            yPosition += 10;

            // Warning box
            checkAddPage(25);
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'bold');
            pdf.text('️Pattern Testing Notice', margin, yPosition);
            yPosition += 6;
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(9);
            const warningText = pdf.splitTextToSize(
                'These patterns have not been thoroughly tested! If you find an issue, I\'d love to hear from you. You can contact me at: info@adventurersstitchbook.quest (Also: Sorry!)',
                contentWidth
            );
            pdf.text(warningText, margin, yPosition);
            yPosition += warningText.length * 4 + 5;

            // Materials & Notes
            checkAddPage(20);
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(11);
            pdf.text('Materials & Notes', margin, yPosition);
            yPosition += 6;
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(9);
            const materialsText = [
                'I use a 2.5 mm hook and the cheapest 8/4 cotton yarn I can find.',
                'The pattern does not define specific color choices - pick the yarn you have and colors you like!',
            ];
            materialsText.forEach(line => {
                const split = pdf.splitTextToSize(line, contentWidth);
                checkAddPage(split.length * 4 + 2);
                pdf.text(split, margin, yPosition);
                yPosition += split.length * 4 + 2;
            });
            yPosition += 3;

            // Magnets section
            checkAddPage(20);
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(11);
            pdf.text('Magnets', margin, yPosition);
            yPosition += 6;
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(9);
            const magnetsText = [
                'I use magnets in these patterns for securing pieces together and allowing for adjustable positioning on the character and to allow for changing the equipment the character wields.',
                'I\'m using 4x1 mm disc magnets, available from various online retailers, but you can also just sew the pieces on.',
                'Safety warning: Using magnets means that these are not suitable as toys for small children!',
            ];
            magnetsText.forEach(line => {
                const split = pdf.splitTextToSize(line, contentWidth);
                checkAddPage(split.length * 4 + 2);
                pdf.text(split, margin, yPosition);
                yPosition += split.length * 4 + 2;
            });
            yPosition += 5;

            // Pattern sections - using for...of to allow await
            for (const section of sections) {
                if (!section.value || !section.pattern) continue;

                checkAddPage(15);
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(14);
                pdf.text(section.category.toUpperCase(), margin, yPosition);
                yPosition += 8;

                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(11);
                pdf.text(section.pattern.title, margin, yPosition);
                yPosition += 6;

                if (section.pattern.description) {
                    pdf.setFont('helvetica', 'italic');
                    pdf.setFontSize(9);
                    const desc = pdf.splitTextToSize(section.pattern.description, contentWidth);
                    checkAddPage(desc.length * 4);
                    pdf.text(desc, margin, yPosition);
                    yPosition += desc.length * 4 + 3;
                }

                if (section.pattern.stitches && section.pattern.stitches.length > 0) {
                    pdf.setFont('helvetica', 'normal');
                    pdf.setFontSize(9);

                    for (let index = 0; index < section.pattern.stitches.length; index++) {
                        const stitch = section.pattern.stitches[index];

                        // Check if this is a subsection header
                        const subsectionMatch = stitch.step.match(/^===\s*(.+?)\s*===$/);

                        if (subsectionMatch) {
                            checkAddPage(8);
                            pdf.setFont('helvetica', 'bold');
                            pdf.setFontSize(10);
                            pdf.text(subsectionMatch[1], margin + 2, yPosition);
                            yPosition += 6;
                            pdf.setFont('helvetica', 'normal');
                            pdf.setFontSize(9);
                            continue;
                        }

                        const hasImage = stitch.image && STEP_IMAGES[stitch.image];

                        // Check space needed for text + optional image
                        const spaceNeeded = hasImage ? 50 : 5;
                        checkAddPage(spaceNeeded);

                        const stepText = `${index + 1}. ${stitch.step}`;
                        const split = pdf.splitTextToSize(stepText, contentWidth - 5);
                        pdf.text(split, margin + 5, yPosition);
                        yPosition += split.length * 4 + 2;

                        // Add image if available
                        if (hasImage) {
                            try {
                                const imgUrl = STEP_IMAGES[stitch.image!];

                                // Load image to get actual dimensions
                                const img = new Image();
                                img.src = imgUrl;
                                await new Promise((resolve) => {
                                    img.onload = resolve;
                                    img.onerror = resolve;
                                });

                                const maxWidth = contentWidth - 20; // Leave some margin
                                const maxHeight = 80; // Max height in mm

                                // Calculate dimensions maintaining aspect ratio
                                let imgWidth = (img.width * 0.264583) / 2; // Convert px to mm at 96dpi, scale down
                                let imgHeight = (img.height * 0.264583) / 2;

                                // Scale down if too large
                                if (imgWidth > maxWidth) {
                                    const ratio = maxWidth / imgWidth;
                                    imgWidth = maxWidth;
                                    imgHeight = imgHeight * ratio;
                                }
                                if (imgHeight > maxHeight) {
                                    const ratio = maxHeight / imgHeight;
                                    imgHeight = maxHeight;
                                    imgWidth = imgWidth * ratio;
                                }

                                checkAddPage(imgHeight + 5);
                                pdf.addImage(imgUrl, 'PNG', margin + 10, yPosition, imgWidth, imgHeight);
                                yPosition += imgHeight + 3;
                            } catch (err) {
                                console.warn('Failed to add image to PDF:', stitch.image, err);
                            }
                        }
                    }
                    yPosition += 2;
                }

                if (section.pattern.notes) {
                    checkAddPage(8);
                    pdf.setFont('helvetica', 'bold');
                    pdf.setFontSize(9);
                    pdf.text('Notes: ', margin, yPosition);
                    pdf.setFont('helvetica', 'normal');
                    const notes = pdf.splitTextToSize(section.pattern.notes, contentWidth - 15);
                    pdf.text(notes, margin + 15, yPosition);
                    yPosition += notes.length * 4 + 3;
                }

                yPosition += 3;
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
                <div style={{
                    marginTop: '1rem',
                    display: 'flex',
                    justifyContent: 'center'
                }} className="no-print">
                    <label style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        fontSize: '0.95rem',
                        padding: '0.5rem 1rem',
                        background: 'rgba(255, 255, 255, 0.7)',
                        borderRadius: '8px',
                        userSelect: 'none'
                    }}>
                        <span>Keep Screen Awake</span>
                        <div style={{
                            position: 'relative',
                            width: '44px',
                            height: '24px',
                            background: keepAwake ? 'rgb(183, 82, 45)' : '#ccc',
                            borderRadius: '12px',
                            transition: 'background 0.3s ease',
                            cursor: 'pointer'
                        }}>
                            <input
                                type="checkbox"
                                checked={keepAwake}
                                onChange={(e) => setKeepAwake(e.target.checked)}
                                style={{
                                    opacity: 0,
                                    width: 0,
                                    height: 0,
                                    position: 'absolute'
                                }}
                            />
                            <div style={{
                                position: 'absolute',
                                top: '2px',
                                left: keepAwake ? '22px' : '2px',
                                width: '20px',
                                height: '20px',
                                background: 'white',
                                borderRadius: '50%',
                                transition: 'left 0.3s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                            }} />
                        </div>
                    </label>
                </div>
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
                        <h2 className="pattern-heading" style={{
                            fontSize: '1.8em',
                            fontWeight: 'bold',
                            marginTop: '2em',
                            marginBottom: '0.5em',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>{s.category}</h2>
                        {!s.value ? (
                            <div className="preview-empty">No selection</div>
                        ) : !s.pattern ? (
                            <div className="preview-empty">Pattern not available for '{s.value}'</div>
                        ) : (
                            <div className="pattern-content">
                                <h3 style={{
                                    fontSize: '1.4em',
                                    fontWeight: 'bold',
                                    color: '#5d4e37',
                                    marginTop: '0.5em',
                                    marginBottom: '0.3em'
                                }}>{s.pattern.title}</h3>
                                {s.pattern.description && <div className="pattern-description">{s.pattern.description}</div>}
                                {s.pattern.stitches && s.pattern.stitches.length > 0 && (
                                    <ol className="pattern-steps">
                                        {s.pattern.stitches.map((st, i) => {
                                            // Check if this is a subsection header (format: "=== Title ===")
                                            const subsectionMatch = st.step.match(/^===\s*(.+?)\s*===$/);

                                            if (subsectionMatch) {
                                                return (
                                                    <li key={i} className="pattern-subsection" style={{
                                                        listStyle: 'none',
                                                        marginLeft: '-2em',
                                                        marginTop: '1.5em',
                                                        marginBottom: '0.5em'
                                                    }}>
                                                        <h4 style={{
                                                            fontSize: '1.15em',
                                                            fontWeight: 'bold',
                                                            color: '#6b5d4f',
                                                            margin: 0
                                                        }}>
                                                            {subsectionMatch[1]}
                                                        </h4>
                                                    </li>
                                                );
                                            }

                                            const imageUrl = st.image ? STEP_IMAGES[st.image] : null;
                                            const stepId = `${s.category}-${i}`;
                                            const isCompleted = completedSteps.has(stepId);

                                            return (
                                                <li
                                                    key={i}
                                                    className="pattern-step"
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'flex-start',
                                                        gap: '16px',
                                                        cursor: 'pointer',
                                                        userSelect: 'none'
                                                    }}
                                                    onClick={() => toggleStepCompletion(stepId)}
                                                >
                                                    <span style={{
                                                        flex: 1,
                                                        textDecoration: isCompleted ? 'line-through' : 'none',
                                                        opacity: isCompleted ? 0.6 : 1
                                                    }}>
                                                        {st.step}
                                                    </span>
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
