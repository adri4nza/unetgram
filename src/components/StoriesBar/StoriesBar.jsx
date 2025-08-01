import { Box, Avatar, Text, Flex, Modal, ModalOverlay, ModalContent, ModalBody, ModalCloseButton, useDisclosure, Image, IconButton, Progress } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";

// Datos mockeados de historias
const mockStories = [
  {
    id: 1,
    username: "mi_usuario",
    isOwn: true,
    stories: [
      { id: "1a", img: "/public/profilepic.png" },
      { id: "1b", img: "/public/img1.png" },
    ],
  },
  {
    id: 2,
    username: "usuario1",
    isOwn: false,
    stories: [
      { id: "2a", img: "/public/img1.png" },
      { id: "2b", img: "/public/img2.png" },
    ],
  },
  {
    id: 3,
    username: "usuario2",
    isOwn: false,
    stories: [
      { id: "3a", img: "/public/img2.png" },
      { id: "3b", img: "/public/img3.png" },
      { id: "3c", img: "/public/img4.png" },
    ],
  },
  {
    id: 4,
    username: "usuario3",
    isOwn: false,
    stories: [
      { id: "4a", img: "/public/img3.png" },
    ],
  },
];

const STORY_DURATION = 3000; // 3 segundos

const StoriesBar = () => {
  const [selectedUserIdx, setSelectedUserIdx] = useState(null);
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const handleStoryClick = (userIdx) => {
    setSelectedUserIdx(userIdx);
    setSelectedStoryIdx(0);
    onOpen();
  };

  const handleClose = () => {
    setSelectedUserIdx(null);
    setSelectedStoryIdx(0);
    onClose();
  };

  const handlePrev = () => {
    if (selectedUserIdx === null) return;
    if (selectedStoryIdx > 0) {
      setSelectedStoryIdx(selectedStoryIdx - 1);
    } else if (selectedUserIdx > 0) {
      const prevUserIdx = selectedUserIdx - 1;
      setSelectedUserIdx(prevUserIdx);
      setSelectedStoryIdx(mockStories[prevUserIdx].stories.length - 1);
    }
  };

  const handleNext = () => {
    if (selectedUserIdx === null) return;
    const userStories = mockStories[selectedUserIdx].stories;
    if (selectedStoryIdx < userStories.length - 1) {
      setSelectedStoryIdx(selectedStoryIdx + 1);
    } else if (selectedUserIdx < mockStories.length - 1) {
      setSelectedUserIdx(selectedUserIdx + 1);
      setSelectedStoryIdx(0);
    } else {
      handleClose();
    }
  };

  // Autoavance y barra de progreso animada
  useEffect(() => {
    if (!isOpen || selectedUserIdx === null || selectedStoryIdx === null) return;
    setProgress(0);
    let start;
    let frame;
    function animate(ts) {
      if (!start) start = ts;
      const elapsed = ts - start;
      const percent = Math.min((elapsed / STORY_DURATION) * 100, 100);
      setProgress(percent);
      if (percent < 100) {
        frame = requestAnimationFrame(animate);
      } else {
        handleNext();
      }
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [isOpen, selectedUserIdx, selectedStoryIdx]);

  const selectedUser = selectedUserIdx !== null ? mockStories[selectedUserIdx] : null;
  const selectedStory = selectedUser ? selectedUser.stories[selectedStoryIdx] : null;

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
        {mockStories.map((user, idx) => (
          <Box key={user.id} textAlign="center" cursor="pointer" onClick={() => handleStoryClick(idx)}>
            <Avatar
              src={user.stories[0].img}
              size="lg"
              border={user.isOwn ? "2px solid #3182ce" : "2px solid #fff"}
              boxShadow={user.isOwn ? "0 0 0 2px #3182ce" : "none"}
            />
            <Text mt={2} fontSize="sm" color="white" noOfLines={1} maxW={16}>
              {user.isOwn ? "Tu historia" : user.username}
            </Text>
          </Box>
        ))}
      </Flex>
      <Modal isOpen={isOpen} onClose={handleClose} isCentered size="md">
        <ModalOverlay />
        <ModalContent bg="black" borderRadius="lg" minW="350px">
          <ModalCloseButton color="white" />
          <ModalBody p={4} display="flex" flexDirection="column" alignItems="center" position="relative">
            {selectedUser && selectedStory && (
              <>
                {/* Barra de progreso */}
                <Flex w="full" mb={2} gap={1}>
                  {selectedUser.stories.map((story, idx) => (
                    <Progress
                      key={story.id}
                      value={
                        idx < selectedStoryIdx
                          ? 100
                          : idx === selectedStoryIdx
                          ? progress
                          : 0
                      }
                      size="xs"
                      flex={1}
                      colorScheme="blue"
                      bg="gray.600"
                      borderRadius="md"
                      transition={idx === selectedStoryIdx ? "none" : "all 0.3s"}
                    />
                  ))}
                </Flex>
                <Avatar src={selectedUser.stories[0].img} size="xl" mb={4} />
                <Text color="white" fontWeight="bold" mb={2}>{selectedUser.username}</Text>
                <Box position="relative" w="full" display="flex" alignItems="center" justifyContent="center">
                  <IconButton
                    icon={<ChevronLeftIcon boxSize={6} />}
                    aria-label="Anterior"
                    onClick={handlePrev}
                    position="absolute"
                    left={0}
                    top="50%"
                    transform="translateY(-50%)"
                    bg="transparent"
                    color="white"
                    _hover={{ bg: "whiteAlpha.300" }}
                  />
                  <Image src={selectedStory.img} alt="story" borderRadius="md" maxH="350px" maxW="full" objectFit="contain" />
                  <IconButton
                    icon={<ChevronRightIcon boxSize={6} />}
                    aria-label="Siguiente"
                    onClick={handleNext}
                    position="absolute"
                    right={0}
                    top="50%"
                    transform="translateY(-50%)"
                    bg="transparent"
                    color="white"
                    _hover={{ bg: "whiteAlpha.300" }}
                  />
                </Box>
              </>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default StoriesBar;
