import jsPDF from 'jspdf';
import { Pattern } from '../patterns';
import { STEP_IMAGES } from './patternImages';

type PatternSection = {
    category: string;
    value: string;
    pattern: Pattern | null;
};

export async function generatePatternPDF(
    characterName: string,
    sections: PatternSection[]
): Promise<void> {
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
        const warningLines = [
            'These patterns have not been thoroughly tested! If you find an issue, I\'d love to hear from you.',
            'You can contact me at: info@adventurersstitchbook.quest',
            '(Also: Sorry!)'
        ];
        for (const line of warningLines) {
            const split = pdf.splitTextToSize(line, contentWidth);
            checkAddPage(split.length * 4);
            pdf.text(split, margin, yPosition);
            yPosition += split.length * 4 + 2;
        }
        yPosition += 5;

        // General notes
        checkAddPage(30);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.text('Materials & Notes', margin, yPosition);
        yPosition += 5;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        const generalNotes = [
            'I use a 2.5 mm hook and the cheapest 8/4 cotton yarn I can find.',
            'The pattern does not define specific color choices - pick the yarn you have and colors you like!',
            '',
            'Magnets:',
            'I use magnets in these patterns for securing pieces together and allowing for adjustable positioning.',
            'I\'m using 4x1 mm disc magnets, but you can also just sew the pieces on.',
            'Safety warning: Using magnets means that these are not suitable as toys for small children!'
        ];
        for (const line of generalNotes) {
            if (line === '') {
                yPosition += 3;
                continue;
            }
            const split = pdf.splitTextToSize(line, contentWidth);
            checkAddPage(split.length * 4);
            pdf.text(split, margin, yPosition);
            yPosition += split.length * 4 + 2;
        }
        yPosition += 5;

        // Pattern sections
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

                    const split = pdf.splitTextToSize(stitch.step, contentWidth - 5);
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
        throw new Error('Failed to generate PDF. Please try again.');
    }
}
