import { Avatar, Box, Text } from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";

const StoryAvatar = ({
  user,
  isOwn,
  hasStories,
  onClick,
  showAdd,
  label,
  profilePic,
}) => (
  <Box textAlign="center" position="relative">
    <Avatar
      src={profilePic || undefined}
      size="lg"
      border={isOwn ? "2px solid #3182ce" : "2px solid #fff"}
      cursor="pointer"
      onClick={onClick}
    />
    {showAdd && (
      <Box
        position="absolute"
        bottom={4}
        right={0}
        bg="blue.500"
        borderRadius="full"
        p={1}
        boxSize={6}
        display="flex"
        alignItems="center"
        justifyContent="center"
        pointerEvents="none"
      >
        <AddIcon color="white" boxSize={3} />
      </Box>
    )}
    <Text mt={2} fontSize="sm" color="text" noOfLines={1} maxW={16}>
      {label}
    </Text>
  </Box>
);

export default StoryAvatar;
