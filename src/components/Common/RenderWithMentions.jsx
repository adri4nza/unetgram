import { Link } from "react-router-dom";

export function renderTextWithMentions(text, linkStyle = { color: '#3182ce', fontWeight: 500 }) {
  const parts = text.split(/(@[a-zA-Z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (/^@[a-zA-Z0-9_]+$/.test(part)) {
      const username = part.slice(1);
      return (
        <Link key={idx} to={`/${username}`} style={linkStyle}>
          {part}
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}
