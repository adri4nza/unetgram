import { Box, Heading, VStack, Flex, Avatar, Text } from "@chakra-ui/react";

const ChatList = ({
  followedUsers,
  selectedChat,
  setSelectedChat,
  setShowChat
}) => (
  <Box
    w={{ base: "100%", md: "300px" }}
    minW={{ base: "100%", md: "300px" }}
    maxW={{ base: "100%", md: "300px" }}
    display={{ base: "block", md: "block" }}
    bg="card"
    borderRight={{ base: "none", md: "1px solid" }}
    borderColor={{ base: undefined, md: "border" }}
    pr={2}
    pl={2}
    borderRadius={8}
    transition="all 0.3s"
  >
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
  </Box>
);

export default ChatList;
