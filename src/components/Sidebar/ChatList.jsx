import { Box, Heading, VStack, Flex, Avatar, Text } from "@chakra-ui/react";

const ChatList = ({
  followedUsers,
  selectedChat,
  setSelectedChat,
  setShowChat
}) => (
  <>
    <Heading size="sm" mb={4} ml={6} mt={4} color="text">Chats</Heading>
    <VStack align="stretch" spacing={2}>
      {followedUsers.length === 0 ? (
        <Text color="text">No sigues a ningún usuario.</Text>
      ) : followedUsers.map((conv) => (
        <Flex
          key={conv.uid}
          align="center"
          gap={3}
          p={2}
          borderRadius={8}
          bg={selectedChat?.uid === conv.uid ? "primary" : "transparent"}
          cursor="pointer"
          _hover={selectedChat?.uid !== conv.uid ? { bg: "hover" } : {}}
          onClick={() => {
            setSelectedChat(conv);
            if (window.innerWidth < 768) setShowChat(true);
          }}
        >
          <Avatar src={conv.profilePicURL} size="sm" />
          <Box>
            <Text fontWeight="bold" fontSize="sm" color="text">@{conv.username}</Text>
            <Text fontSize="xs" color="text" noOfLines={1}>{conv.fullName}</Text>
          </Box>
        </Flex>
      ))}
    </VStack>
  </>
);

export default ChatList;
