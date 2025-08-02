import { Box, Button, Flex, InputGroup, InputRightElement, Text, useDisclosure, useColorMode } from "@chakra-ui/react";
import { useRef, useState } from "react";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { FaRegComment } from "react-icons/fa";
import usePostComment from "../../hooks/usePostComment";
import useAuthStore from "../../store/authStore";
import useLikePost from "../../hooks/useLikePost";
import { timeAgo } from "../../utils/timeAgo";
import CommentsModal from "../Modals/CommentsModal";
import useGetFollowingUsers from "../../hooks/useGetFollowingUsers";
import { List, ListItem, Box as ChakraBox } from "@chakra-ui/react";
import MentionInput from "../Common/MentionInput";

const PostFooter = ({ post, isProfilePage, creatorProfile }) => {
	const { isCommenting, handlePostComment } = usePostComment();
	const [comment, setComment] = useState("");
	const authUser = useAuthStore((state) => state.user);
	const commentRef = useRef(null);
	const { handleLikePost, isLiked, likes } = useLikePost(post);
	const { isOpen, onOpen, onClose } = useDisclosure();
	const { colorMode } = useColorMode();
	const iconColor = colorMode === "light" ? "#000" : "#fff";
	const likeColor = isLiked ? "#e53e3e" : iconColor;
	const { followingUsers } = useGetFollowingUsers();
	const [mentionQuery, setMentionQuery] = useState("");
	const [showMentions, setShowMentions] = useState(false);
	const [mentionStart, setMentionStart] = useState(null);

	const handleSubmitComment = async () => {
		await handlePostComment(post.id, comment);
		setComment("");
	};

	const handleCommentChange = (e) => {
		const value = e.target.value;
		setComment(value);
		const cursor = e.target.selectionStart;
		const textUntilCursor = value.slice(0, cursor);
		const match = /(^|\s)@(\w*)$/.exec(textUntilCursor);
		if (match) {
			setShowMentions(true);
			setMentionQuery(match[2]);
			setMentionStart(cursor - match[2].length);
		} else {
			setShowMentions(false);
			setMentionQuery("");
			setMentionStart(null);
		}
	};

	const handleSelectMention = (username) => {
		if (mentionStart !== null) {
			const before = comment.slice(0, mentionStart - 1 >= 0 ? mentionStart - 1 : 0);
			const after = comment.slice(commentRef.current.selectionStart);
			const newComment = before + "@" + username + " " + after;
			setComment(newComment);
			setShowMentions(false);
			setMentionQuery("");
			setMentionStart(null);
			setTimeout(() => {
				commentRef.current.focus();
			}, 0);
		}
	};

	return (
		<Box mb={10} marginTop={"auto"}>
			<Flex alignItems={"center"} gap={4} w={"full"} pt={0} mb={2} mt={4}>
				<Box onClick={handleLikePost} cursor={"pointer"} fontSize={22}>
					{isLiked ? (
						<AiFillHeart size={22} color={likeColor} />
					) : (
						<AiOutlineHeart size={22} color={iconColor} />
					)}
				</Box>

				<Box cursor={"pointer"} fontSize={20} onClick={() => commentRef.current.focus()}>
					<FaRegComment size={20} color={iconColor} />
				</Box>
			</Flex>
			<Text fontWeight={600} fontSize={"sm"}>
				{likes} likes
			</Text>

			{isProfilePage && (
				<Text fontSize='12' color={"gray"}>
					Publicado {timeAgo(post.createdAt)}
				</Text>
			)}

			{!isProfilePage && (
				<>
					<Text fontSize='sm' fontWeight={700}>
						{creatorProfile?.username}{" "}
						<Text as='span' fontWeight={400}>
							{post.caption}
						</Text>
					</Text>
					{post.comments.length > 0 && (
						<Text fontSize='sm' color={"gray"} cursor={"pointer"} onClick={onOpen}>
							Ver los {post.comments.length} comentarios.
						</Text>
					)}
					{/* COMMENTS MODAL ONLY IN THE HOME PAGE */}
					{isOpen ? <CommentsModal isOpen={isOpen} onClose={onClose} post={post} /> : null}
				</>
			)}

			{authUser && (
				<Flex alignItems={"center"} gap={2} justifyContent={"space-between"} w={"full"}>
					<InputGroup>
						<MentionInput
							value={comment}
							onChange={setComment}
							placeholder={"Agrega un comentario..."}
							inputProps={{ variant: "flushed", fontSize: 14, ref: commentRef }}
						/>
						<InputRightElement>
							<Button
								fontSize={14}
								color={"blue.500"}
								fontWeight={600}
								cursor={"pointer"}
								_hover={{ color: "white" }}
								bg={"transparent"}
								onClick={handleSubmitComment}
								isLoading={isCommenting}
							>
								Publicar
							</Button>
						</InputRightElement>
					</InputGroup>
					{showMentions && followingUsers.length > 0 && (
						<ChakraBox position="absolute" bg="card" border="1px solid" borderColor="border" borderRadius={8} mt={1} zIndex={10} maxH="150px" overflowY="auto" w="full">
							<List>
								{followingUsers.filter(u => u.username.toLowerCase().includes(mentionQuery.toLowerCase())).map(u => (
									<ListItem key={u.uid} px={3} py={2} cursor="pointer" _hover={{ bg: "hover" }} onClick={() => handleSelectMention(u.username)}>
										<b>@{u.username}</b> <span style={{ color: "gray" }}>{u.fullName}</span>
									</ListItem>
								))}
							</List>
						</ChakraBox>
					)}
				</Flex>
			)}
		</Box>
	);
};

export default PostFooter;
