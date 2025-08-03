import {
	Avatar,
	Button,
	Divider,
	Flex,
	GridItem,
	Image,
	Modal,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalOverlay,
	Text,
	VStack,
	useDisclosure,
} from "@chakra-ui/react";
import { AiFillHeart } from "react-icons/ai";
import { FaComment } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import CommentList from "../Comment/CommentList";
import PostFooter from "../FeedPosts/PostFooter";
import useUserProfileStore from "../../store/userProfileStore";
import useAuthStore from "../../store/authStore";
import useShowToast from "../../hooks/useShowToast";
import { useState } from "react";
import { deleteObject, ref } from "firebase/storage";
import { firestore, storage } from "../../firebase/firebase";
import { arrayRemove, deleteDoc, doc, updateDoc } from "firebase/firestore";
import usePostStore from "../../store/postStore";
import Caption from "../Comment/Caption";
import useComments from "../../hooks/useComments";
import ImageModal from "../Common/ImageModal";

const ProfilePost = ({ post, isOpen: isOpenProp, onClose: onCloseProp }) => {
	const { isOpen, onOpen, onClose } = useDisclosure();
	const userProfile = post.userProfile || useUserProfileStore((state) => state.userProfile);
	const authUser = useAuthStore((state) => state.user);
	const showToast = useShowToast();
	const [isDeleting, setIsDeleting] = useState(false);
	const [isImgModalOpen, setIsImgModalOpen] = useState(false);
	const deletePost = usePostStore((state) => state.deletePost);
	const decrementPostsCount = useUserProfileStore((state) => state.deletePost);
	const { comments, loading, addComment, isAdding, error } = useComments(post.id);

	const handleDeletePost = async () => {
		if (!window.confirm("Are you sure you want to delete this post?")) return;
		if (isDeleting) return;

		try {
			const imageRef = ref(storage, `posts/${post.id}`);
			await deleteObject(imageRef);
			const userRef = doc(firestore, "users", authUser.uid);
			await deleteDoc(doc(firestore, "posts", post.id));

			await updateDoc(userRef, {
				posts: arrayRemove(post.id),
			});

			deletePost(post.id);
			decrementPostsCount(post.id);
			showToast("Success", "Post deleted successfully", "success");
		} catch (error) {
			showToast("Error", error.message, "error");
		} finally {
			setIsDeleting(false);
		}
	};

	const isControlled = isOpenProp !== undefined && onCloseProp !== undefined;
	return (
		<>
			<GridItem
				cursor={"pointer"}
				borderRadius={4}
				overflow={"hidden"}
				border={"1px solid"}
				borderColor={"whiteAlpha.300"}
				position={"relative"}
				aspectRatio={1 / 1}
				onClick={isControlled ? undefined : onOpen}
			>
				<Flex
					opacity={0}
					_hover={{ opacity: 1, bg: "rgba(51, 47, 47, 0.456)" }}
					position={"absolute"}
					top={0}
					left={0}
					right={0}
					bottom={0}
					transition={"all 0.3s ease"}
					zIndex={1}
					justifyContent={"center"}
				>
					<Flex alignItems={"center"} justifyContent={"center"} gap={50}>
						<Flex color={"white"} _hover={{ color: "primary" }}>
							<AiFillHeart size={20} />
							<Text fontWeight={"bold"} ml={2} color={"white"}>
								{post.likes.length}
							</Text>
						</Flex>

						<Flex color={"white"} _hover={{ color: "primary" }}>
							<FaComment size={20} />
							<Text fontWeight={"bold"} ml={2} color={"white"}>
								{comments.length}
							</Text>
						</Flex>
					</Flex>
				</Flex>

				<Image src={post.imageURL} alt='profile post' w={"100%"} h={"100%"} objectFit={"cover"} />
			</GridItem>

			<Modal isOpen={isControlled ? isOpenProp : isOpen} onClose={isControlled ? onCloseProp : onClose} isCentered={true} size={{ base: "md", sm: "lg", md: "5xl" }} motionPreset="scale">
				<ModalOverlay />
				<ModalContent
					bg={"card"}
					borderRadius={8}
					border="1px solid"
					borderColor="border"
					mx={{ base: 2, sm: 4, md: 0 }}
					w={{ base: "100%", sm: "90%", md: "auto" }}
				>
					<ModalCloseButton />
					<ModalBody bg={"card"} pb={5}>
						<Flex
							gap='4'
							w={{ base: "90%", sm: "70%", md: "full" }}
							mx={"auto"}
							maxH={"90vh"}
							minH={"50vh"}
							flexDir={{ base: "column", md: "row" }}
						>
							<Flex
								borderRadius={4}
								overflow={"hidden"}
								border={"1px solid"}
								borderColor={"border"}
								flex={{ base: "unset", md: 1.5 }}
								justifyContent={"center"}
								alignItems={"center"}
								mb={{ base: 4, md: 0 }}
							>
								<Image
									src={post.imageURL}
									alt='profile post'
									maxH={{ base: "40vh", md: "unset" }}
									maxW="100%"
									cursor="zoom-in"
									onClick={() => setIsImgModalOpen(true)}
								/>
							</Flex>
							<Flex flex={1} flexDir={"column"} px={{ base: 2, md: 10 }} py={3}>
								<Flex alignItems={"center"} justifyContent={"space-between"}>
									{post.caption && <Caption post={post} />}
									{authUser?.uid === userProfile.uid && (
										<Button
											size={"sm"}
											bg={"transparent"}
											_hover={{ bg: "whiteAlpha.300", color: "red.600" }}
											borderRadius={4}
											p={1}
											onClick={handleDeletePost}
											isLoading={isDeleting}
										>
											<MdDelete size={20} cursor='pointer' />
										</Button>
									)}
								</Flex>
								<Divider my={4} bg={"gray.500"} />

								<VStack w='full' alignItems={"start"} maxH={{ base: "200px", md: "350px" }} overflowY="auto">
									<CommentList comments={comments} />
								</VStack>
								<Divider my={4} bg={"gray.8000"} />

								<PostFooter isProfilePage={true} post={post} />
							</Flex>
						</Flex>
					</ModalBody>
				</ModalContent>
			</Modal>

			<ImageModal
				isOpen={isImgModalOpen}
				onClose={() => setIsImgModalOpen(false)}
				imageURL={post.imageURL}
				alt="profile post full"
			/>
		</>
	);
};

export default ProfilePost;
