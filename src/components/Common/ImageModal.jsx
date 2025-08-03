import { Modal, ModalOverlay, ModalContent, ModalCloseButton, Image } from "@chakra-ui/react";

const ImageModal = ({ isOpen, onClose, imageURL, alt = "Imagen" }) => (
  <Modal isOpen={isOpen} onClose={onClose} isCentered size={{ base: "full", md: "2xl" }} motionPreset="scale">
    <ModalOverlay />
    <ModalContent
      bg="transparent"
      boxShadow="none"
      maxW="90vw"
      maxH="90vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      position="relative"
    >
      <ModalCloseButton color="white" zIndex={2} />
      <Image src={imageURL} alt={alt} maxW="90vw" maxH="80vh" borderRadius={8} boxShadow="lg" />
    </ModalContent>
  </Modal>
);

export default ImageModal;
