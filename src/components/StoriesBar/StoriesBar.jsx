import { Box, Avatar, Text, Flex, Modal, ModalOverlay, ModalContent, ModalBody, ModalCloseButton, useDisclosure, Image } from "@chakra-ui/react";
import { useState } from "react";

// Datos mockeados de historias
const mockStories = [
  {
    id: 1,
    username: "mi_usuario",
    img: "/public/profilepic.png",
    isOwn: true,
  },
  {
    id: 2,
    username: "usuario1",
    img: "/public/img1.png",
    isOwn: false,
  },
  {
    id: 3,
    username: "usuario2",
    img: "/public/img2.png",
    isOwn: false,
  },
  {
    id: 4,
    username: "usuario3",
    img: "/public/img3.png",
    isOwn: false,
  },
];

const StoriesBar = () => {
  const [selectedStory, setSelectedStory] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const handleStoryClick = (story) => {
    setSelectedStory(story);
    onOpen();
  };

  return (
    <Box
      w="full"
      py={4}
      px={2}
      bg="black"
      borderBottomWidth={1}
      borderColor="gray.700"
      zIndex={10}
      boxShadow="md"
    >
      <Flex gap={4} overflowX="auto">
        {mockStories.map((story) => (
          <Box key={story.id} textAlign="center" cursor="pointer" onClick={() => handleStoryClick(story)}>
            <Avatar
              src={story.img}
              size="lg"
              border={story.isOwn ? "2px solid #3182ce" : "2px solid #fff"}
              boxShadow={story.isOwn ? "0 0 0 2px #3182ce" : "none"}
            />
            <Text mt={2} fontSize="sm" color="white" noOfLines={1} maxW={16}>
              {story.isOwn ? "Tu historia" : story.username}
            </Text>
          </Box>
        ))}
      </Flex>
      <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
        <ModalOverlay />
        <ModalContent bg="black" borderRadius="lg">
          <ModalCloseButton color="white" />
          <ModalBody p={4} display="flex" flexDirection="column" alignItems="center">
            {selectedStory && (
              <>
                <Avatar src={selectedStory.img} size="xl" mb={4} />
                <Text color="white" fontWeight="bold" mb={2}>{selectedStory.username}</Text>
                <Image src={selectedStory.img} alt="story" borderRadius="md" maxH="350px" maxW="full" objectFit="contain" />
              </>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default StoriesBar;
