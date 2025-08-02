import { Box, Container, Flex, Skeleton, SkeletonCircle, Text, VStack } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import FeedPost from "./FeedPost";
import useGetFeedPosts from "../../hooks/useGetFeedPosts";
import ProfilePost from "../Profile/ProfilePost";
import { useSearchParams } from "react-router-dom";

const FeedPosts = ({ postId }) => {
	const { isLoading, posts } = useGetFeedPosts();
	const [modalPost, setModalPost] = useState(null);
	const [searchParams, setSearchParams] = useSearchParams();

	useEffect(() => {
		if (postId && posts.length > 0) {
			const found = posts.find((p) => p.id === postId);
			setModalPost(found || null);
		} else {
			setModalPost(null);
		}
	}, [postId, posts]);

	const handleCloseModal = () => {
		setModalPost(null);
		searchParams.delete("postId");
		setSearchParams(searchParams, { replace: true });
	};

	return (
		<Container maxW={"container.sm"} py={10} px={2}>
			{isLoading &&
				[0, 1, 2].map((_, idx) => (
					<VStack key={idx} gap={4} alignItems={"flex-start"} mb={10}>
						<Flex gap='2'>
							<SkeletonCircle size='10' />
							<VStack gap={2} alignItems={"flex-start"}>
								<Skeleton height='10px' w={"200px"} />
								<Skeleton height='10px' w={"200px"} />
							</VStack>
						</Flex>
						<Skeleton w={"full"}>
							<Box h={"400px"}>contents wrapped</Box>
						</Skeleton>
					</VStack>
				))}

			{!isLoading && posts.length > 0 && posts.map((post) => <FeedPost key={post.id} post={post} />)}
			{!isLoading && posts.length === 0 && (
				<>
					<Text fontSize={"md"} color={"red.400"}>
						Dayuum. Looks like you don&apos;t have any friends.
					</Text>
					<Text color={"red.400"}>Stop coding and go make some!!</Text>
				</>
			)}

			{/* Modal para mostrar el post completo si postId está presente */}
			{modalPost && modalPost.userProfile && (
				<ProfilePost post={modalPost} isOpen={!!modalPost} onClose={handleCloseModal} />
			)}
		</Container>
	);
};

export default FeedPosts;
