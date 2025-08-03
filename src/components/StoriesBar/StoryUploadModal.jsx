import { Modal, ModalOverlay, ModalContent, ModalBody, ModalCloseButton, Text, Box, Image } from "@chakra-ui/react";

const StoryUploadModal = ({
  isOpen,
  onClose,
  handleFileChange,
  previewUrl,
  handleUploadStory,
  isUploading
}) => (
  <Modal isOpen={isOpen} onClose={onClose} isCentered size="sm">
    <ModalOverlay />
    <ModalContent bg="card" borderRadius="lg">
      <ModalCloseButton color="text" />
      <ModalBody p={4} display="flex" flexDirection="column" alignItems="center">
        <Text color="text" fontWeight="bold" mb={4}>Subir nueva historia</Text>
        <input type="file" accept="image/*,video/*" style={{ display: "none" }} id="story-upload-input" onChange={handleFileChange} />
        {!previewUrl && (
          <label htmlFor="story-upload-input">
            <Box as="span" color="text" bg="primary" px={4} py={2} borderRadius="md" mb={4} _hover={{ bg: "hover" }} cursor="pointer">
              Seleccionar archivo
            </Box>
          </label>
        )}
        {previewUrl && (
          <Image src={previewUrl} alt="preview" maxH="250px" borderRadius="md" mb={4} />
        )}
        {previewUrl && (
          <Box as="button" color="text" bg="primary" px={4} py={2} borderRadius="md" _hover={{ bg: "hover" }} onClick={handleUploadStory} isLoading={isUploading ? 1 : 0} disabled={isUploading}>
            {isUploading ? "Subiendo..." : "Subir historia"}
          </Box>
        )}
      </ModalBody>
    </ModalContent>
  </Modal>
);

export default StoryUploadModal;
