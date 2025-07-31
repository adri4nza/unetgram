import CreatePost from "./CreatePost";
import Home from "./Home";
import Notifications from "./Notifications";
import ProfileLink from "./ProfileLink";
import Search from "./Search";
import Chats from "./Chats";

const SidebarItems = () => {
	return (
		<>
			<Home />
			<Search />
			<Notifications />
			<Chats />
			<CreatePost />
			<ProfileLink />
		</>
	);
};

export default SidebarItems;
