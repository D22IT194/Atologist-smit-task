module.exports = {
	// ...existing config...
	async rewrites() {
		return [
			{
				source: '/api/register',
				destination: 'https://atologistinfotech.com/api/register.php'
			}
		];
	}
};
