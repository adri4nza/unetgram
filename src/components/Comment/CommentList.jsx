import { VStack, Text } from "@chakra-ui/react";
import Comment from "./Comment";

const CommentList = ({ comments }) => {
  if (!comments || comments.length === 0) {
    return <Text color="gray.400">No hay comentarios aún.</Text>;
  }
  return (
    <VStack align="start" spacing={1} mt={2}>
      {comments.map((comment) => (
        <Comment key={comment.id || comment.createdAt} comment={comment} />
      ))}
    </VStack>
  );
};

export default CommentList;
