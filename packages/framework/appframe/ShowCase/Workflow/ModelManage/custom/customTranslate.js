import translations from '../translate/translationsGerman'

export default function customTranslate(template, replacements) {
	replacements = replacements || {}

	// Translate
	template = translations[template] || template

	// Replace
	return template.replace(/{([^}]+)}/g, (_, key) => replacements[key] || `{${key}}`)
}
