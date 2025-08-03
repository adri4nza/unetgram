import { Modal, ModalOverlay, ModalContent, ModalBody, Flex, Progress, Avatar, Text, IconButton, Box, Image } from "@chakra-ui/react";
import { ChevronLeftIcon, ChevronRightIcon, AddIcon, DeleteIcon } from "@chakra-ui/icons";

const StoryModal = ({
  isOpen,
  onClose,
  selectedUser,
  selectedStory,
  selectedStoryIdx,
  progress,
  handlePrev,
  handleNext,
  handleDeleteStory,
  setIsUploadOpen,
  handleClose,
  loadingViewers,
  viewers
}) => {
  if (!selectedUser || !selectedStory) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay />
      <ModalContent bg="card" borderRadius="lg" minW="350px">
        <ModalBody p={4} display="flex" flexDirection="column" alignItems="center" position="relative">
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
          {/* Header: avatar, username, botón subir y borrar */}
          <Flex w="full" alignItems="center" justifyContent="space-between" mb={2} px={1}>
            <Flex alignItems="center" gap={2}>
              <Avatar src={selectedUser.profilePic || undefined} size="md" />
              <Text color="text" fontWeight="bold">{selectedUser.username}</Text>
            </Flex>
            {selectedUser.isOwn && (
              <Flex gap={2}>
                <IconButton
                  icon={<AddIcon />}
                  aria-label="Subir otra historia"
                  size="sm"
                  colorScheme="blue"
                  variant="ghost"
                  onClick={() => { setIsUploadOpen(true); handleClose(); }}
                  title="Subir otra historia"
                />
                <IconButton
                  icon={<DeleteIcon />}
                  aria-label="Borrar historia"
                  size="sm"
                  colorScheme="red"
                  variant="ghost"
                  onClick={handleDeleteStory}
                  title="Borrar historia"
                />
              </Flex>
            )}
          </Flex>
          {/* Imagen y navegación */}
          <Box position="relative" w="full" display="flex" alignItems="center" justifyContent="center" minH="350px">
            <IconButton
              icon={<ChevronLeftIcon boxSize={6} />}
              aria-label="Anterior"
              onClick={handlePrev}
              position="absolute"
              left={0}
              top="50%"
              transform="translateY(-50%)"
              bg="transparent"
              color="text"
              _hover={{ bg: "whiteAlpha.300" }}
            />
            <Image src={selectedStory.img} alt="story" borderRadius="md" maxH="400px" maxW="90%" objectFit="contain" mx="auto" />
            {selectedStory.text && (
              <Box position="absolute" bottom={4} left="50%" transform="translateX(-50%)" bg="rgba(0,0,0,0.6)" color="white" px={4} py={2} borderRadius="md" maxW="80%" textAlign="center" fontSize="lg" wordBreak="break-word">
                {selectedStory.text}
              </Box>
            )}
            <IconButton
              icon={<ChevronRightIcon boxSize={6} />}
              aria-label="Siguiente"
              onClick={handleNext}
              position="absolute"
              right={0}
              top="50%"
              transform="translateY(-50%)"
              bg="transparent"
              color="text"
              _hover={{ bg: "whiteAlpha.300" }}
            />
          </Box>
          {/* Mostrar viewers si es tu historia */}
          {selectedUser.isOwn && (
            <Box w="full" mt={4}>
              <Text color="text" fontWeight="bold" mb={2} fontSize="sm">
                Visto por:
              </Text>
              {loadingViewers ? (
                <Text color="gray.400" fontSize="sm">Cargando...</Text>
              ) : viewers.length === 0 ? (
                <Text color="gray.400" fontSize="sm">Nadie ha visto esta historia aún.</Text>
              ) : (
                <Flex gap={2} flexWrap="wrap">
                  {viewers.map((viewer) => (
                    <Flex key={viewer.userId} alignItems="center" gap={2} mb={1}>
                      <Avatar src={viewer.profilePicURL || undefined} size="xs" />
                      <Text color="text" fontSize="sm">{viewer.username}</Text>
                    </Flex>
                  ))}
                </Flex>
              )}
            </Box>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default StoryModal;
