import CreatePost from "./CreatePost";
import Home from "./Home";
import Notifications from "./Notifications";
import ProfileLink from "./ProfileLink";
import Search from "./Search";
import Chats from "./Chats";

const SidebarItems = ({ currentPath }) => {
	const isProfile = /^\/[a-zA-Z0-9_.-]+$/.test(currentPath) && !currentPath.startsWith("/chats");
	return (
		<>
			<Home active={currentPath === "/"} />
			<Search active={currentPath === "/search"} />
			<Notifications active={currentPath === "/notifications"} />
			<Chats active={currentPath.startsWith("/chats")} />
			<CreatePost active={currentPath === "/create"} />
			<ProfileLink active={isProfile} />
		</>
	);
};

export default SidebarItems;
