import {
	Button,
	Flex,
	Modal,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalHeader,
	ModalOverlay,
	Text,
} from "@chakra-ui/react";
import CommentList from "../Comment/CommentList";
import useComments from "../../hooks/useComments";
import { useEffect, useRef, useState } from "react";
import MentionInput from "../Common/MentionInput";

const CommentsModal = ({ isOpen, onClose, post }) => {
	const { comments, loading, addComment, isAdding, error } = useComments(post.id);
	const commentsContainerRef = useRef(null);
	const [comment, setComment] = useState("");
	const handleSubmitComment = async (e) => {
		e.preventDefault();
		await addComment(comment);
		setComment("");
	};

	useEffect(() => {
		const scrollToBottom = () => {
			if (commentsContainerRef.current)
				commentsContainerRef.current.scrollTop = commentsContainerRef.current.scrollHeight;
		};
		if (isOpen) {
			setTimeout(() => {
				scrollToBottom();
			}, 100);
		}
	}, [isOpen, comments.length]);

	return (
		<Modal isOpen={isOpen} onClose={onClose} motionPreset='slideInLeft'>
			<ModalOverlay />
			<ModalContent bg={"card"} borderRadius={8} border="1px solid" borderColor={"border"} maxW={"400px"}>
				<ModalHeader>Comentarios</ModalHeader>
				<ModalCloseButton />
				<ModalBody pb={6} bg={"card"}>
					<Flex
						mb={4}
						gap={4}
						flexDir={"column"}
						maxH={"250px"}
						overflowY={"auto"}
						ref={commentsContainerRef}
					>
						<CommentList comments={comments} />
					</Flex>
					<form onSubmit={handleSubmitComment} style={{ marginTop: "2rem" }}>
						<MentionInput
							placeholder='Comment'
							value={comment}
							onChange={setComment}
							inputProps={{ size: "sm", bg: "card", color: "text", borderColor: "border" }}
						/>
						<Flex w={"full"} justifyContent={"flex-end"}>
							<Button type='submit' ml={"auto"} size={"sm"} my={4} isLoading={isAdding}>
								Publicar
							</Button>
						</Flex>
					</form>
					{error && <Text color="red.400" fontSize="sm">{error}</Text>}
				</ModalBody>
			</ModalContent>
		</Modal>
	);
};

export default CommentsModal;