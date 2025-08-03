import { Box, Image } from "@chakra-ui/react";
import PostFooter from "./PostFooter";
import PostHeader from "./PostHeader";
import useGetUserProfileById from "../../hooks/useGetUserProfileById";
import { useState } from "react";
import ImageModal from "../Common/ImageModal";

const FeedPost = ({ post }) => {
	const { userProfile } = useGetUserProfileById(post.createdBy);
	const [isImgModalOpen, setIsImgModalOpen] = useState(false);

	return (
		<>
			<PostHeader post={post} creatorProfile={userProfile} />
			<Box my={2} borderRadius={4} overflow={"hidden"}>
				<Image
					src={post.imageURL}
					alt={"FEED POST IMG"}
					cursor="zoom-in"
					onClick={() => setIsImgModalOpen(true)}
				/>
			</Box>
			<PostFooter post={post} creatorProfile={userProfile} />
			<ImageModal
				isOpen={isImgModalOpen}
				onClose={() => setIsImgModalOpen(false)}
				imageURL={post.imageURL}
				alt="FEED POST IMG FULL"
			/>
		</>
	);
};

export default FeedPost;
