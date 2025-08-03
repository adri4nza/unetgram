import { Box, Text } from "@chakra-ui/react";

const CommentItem = ({ comment }) => {
  return (
    <Box mb={2}>
      <Text fontSize="sm">{comment.comment}</Text>
    </Box>
  );
};

export default CommentItem;
