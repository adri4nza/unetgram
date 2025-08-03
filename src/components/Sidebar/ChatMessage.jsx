import { Box, Text } from "@chakra-ui/react";

const ChatMessage = ({ message, isOwn }) => {
  if (!message) return null;
  return (
    <Box
      display="flex"
      justifyContent={isOwn ? "flex-end" : "flex-start"}
      mb={2}
    >
      <Box
        bg={isOwn ? "primary" : "bg"}
        color={isOwn ? "chatmessage_own_text" : "text"}
        px={3}
        py={2}
        borderRadius={8}
        maxW="60%"
        wordBreak="break-word"
        boxShadow={isOwn ? "chatmessage_own_shadow" : "chatmessage_shadow"}
      >
        {message.imageUrl ? (
          <img src={message.imageUrl} alt="imagen" style={{ maxWidth: "200px", borderRadius: 8 }} />
        ) : (
          <Text fontSize="sm">{message.text}</Text>
        )}
      </Box>
    </Box>
  );
};

export default ChatMessage;
