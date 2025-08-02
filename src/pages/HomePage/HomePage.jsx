import { Box, Container, Flex } from "@chakra-ui/react";
import FeedPosts from "../../components/FeedPosts/FeedPosts";
import StoriesBar from "../../components/StoriesBar/StoriesBar";

const HomePage = () => {
	return (
		<Container maxW={"container.lg"}>
			{/* Barra de historias */}
			<StoriesBar />
			<Flex gap={20}>
				<Box flex={2} py={10}>
					<FeedPosts />
				</Box>
			</Flex>
		</Container>
	);
};

export default HomePage;
