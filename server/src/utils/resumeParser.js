
export const extractResumeText = async (buffer, format) => {
  let text = ''

  if (format === 'pdf') {
    const { PDFParse } = await import('pdf-parse')
    const parser = new PDFParse({ data: buffer })

    try {
      const result = await parser.getText()
      text = result.text
    } finally {
      await parser.destroy()
    }
  } else if (format === 'docx') {
    const { default: mammoth } = await import('mammoth')
    const result = await mammoth.extractRawText({ buffer })
    text = result.value
  } else {
    throw new Error('Unsupported resume format')
  }

  const cleanedText = text
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  if (!cleanedText) {
    throw new Error('No readable text found in resume')
  }

  return cleanedText
}
