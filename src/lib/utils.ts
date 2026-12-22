export function formatDate(dateString: string): string {
	return new Date(dateString).toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		// Frontmatter dates are calendar dates; format in UTC so they don't shift a day back.
		timeZone: 'UTC'
	});
}
