export const timeAgo = (timestamp) => {
	const now = Date.now();
	const secondsAgo = Math.floor((now - timestamp) / 1000);

	if (secondsAgo < 60) {
		return `hace ${secondsAgo}s`;
	} else if (secondsAgo < 3600) {
		const minutesAgo = Math.floor(secondsAgo / 60);
		return `hace ${minutesAgo}m`;
	} else if (secondsAgo < 86400) {
		const hoursAgo = Math.floor(secondsAgo / 3600);
		return `hace ${hoursAgo}h`;
	} else if (secondsAgo < 604800) {
		const daysAgo = Math.floor(secondsAgo / 86400);
		return `hace ${daysAgo}d`;
	} else {
		const weeksAgo = Math.floor(secondsAgo / 604800); // 7 días en segundos
		return `hace ${weeksAgo}w`;
	}
};
