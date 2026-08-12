import React, { useEffect, useState } from "react";
import {
  Flex,
  Heading,
  Text,
  Container,
  Button,
  Collapse,
  Box,
  IconButton,
  useMediaQuery,
  Progress,
  useToast,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { ChevronDownIcon, ChevronUpIcon, CheckIcon } from "@chakra-ui/icons";
import { motion, AnimatePresence } from "framer-motion";
import { getContents, getUserProgress, toggleUserProgress } from "../../api/getStarted";
import useLoading from "../../hooks/useLoading";
import useAuth from "../../hooks/useAuth";
import Loader from "../Loader";

const darkenColor = (hex, amount) => {
  let color = hex.startsWith("#") ? hex.slice(1) : hex;
  const num = parseInt(color, 16);

  let r = (num >> 16) - amount;
  let g = ((num >> 8) & 0x00ff) - amount;
  let b = (num & 0x0000ff) - amount;

  r = r < 0 ? 0 : r;
  g = g < 0 ? 0 : g;
  b = b < 0 ? 0 : b;

  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
};

const ContentsPage = () => {
  const [contents, setContents] = useState(null);
  const { loading, setLoading } = useLoading();
  const [visibleContainer, setVisibleContainer] = useState(null);
  const [reduceContainerSize, setReduceContainerSize] = useState(false);
  const [openTopic, setOpenTopic] = useState(null);
  const { token, user } = useAuth();
  const [completedSubtopics, setCompletedSubtopics] = useState([]);
  const toast = useToast();
  const [isToggling, setIsToggling] = useState(false);

  const [isMobile] = useMediaQuery("(max-width: 1013px)");

  const handleToggle = async (subtopicId) => {
    // handles login before tracking progress
    if (!token?.access) {
      toast({
        title: "Login Required",
        description: "Please log in to track your progress.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    if (isToggling) return;
    
    setIsToggling(true);
    try {
      const res = await toggleUserProgress(subtopicId, token.access);
      if (res?.status === "marked") {
        setCompletedSubtopics((prev) => [...prev, subtopicId]);
        toast({ title: "Marked as complete", status: "success", duration: 2000 });
      } else if (res?.status === "unmarked") {
        setCompletedSubtopics((prev) => prev.filter(id => id !== subtopicId));
        toast({ title: "Marked as incomplete", status: "info", duration: 2000 });
      }
    } catch (e) {
      toast({ title: "Error", description: "Could not update progress", status: "error", duration: 2000 });
    }
    setIsToggling(false);
  };

  // computes level progress
  const getLevelProgress = (level) => {
    let totalSubtopics = 0;
    let completedCount = 0;
    level.topic?.forEach((t) => {
      t.subtopic?.forEach((s) => {
        totalSubtopics++;
        if (completedSubtopics.includes(s.id)) completedCount++;
      });
    });
    if (totalSubtopics === 0) return 0;
    return Math.round((completedCount / totalSubtopics) * 100);
  };

  const toggleVisibility = (index) => {
    setVisibleContainer(visibleContainer === index ? null : index);
    setReduceContainerSize((prevState) =>
      prevState && visibleContainer === index ? false : true
    );
  };

  const toggleTopic = (levelIndex, topicIndex) => {
    const newOpenTopic = `level${levelIndex}_topic${topicIndex}`;
    setOpenTopic((prev) => (prev === newOpenTopic ? "" : newOpenTopic));
  };

  useEffect(() => {
    setLoading(true);
    getContents().then((result) => {
      setContents(result);
      setLoading(false);
    });
  }, []);

  // refetch for changes in token
  useEffect(() => {
    if (token?.access) {
      getUserProgress(token.access)
        .then((ids) => {
          setCompletedSubtopics(ids);
        })
        .catch((err) => {
          console.error("Failed to fetch user progress", err);
          setCompletedSubtopics([]);
        });
    } else {
      setCompletedSubtopics([]);
    }
  }, [token]);

  if (loading) {
    return <Loader />;
  }

  if (isMobile) {
    return (
      <Flex
        minHeight="92vh"
        minWidth="90vw"
        margin={0}
        padding="15px"
        mt="8vh"
        width="100%"
        textColor="white"
        flexDirection="column"
        background="gray.800"
        paddingBottom={"50px"}
      >
        <Container
          textAlign="left"
          marginTop="3vh"
          minWidth="90vw"
          padding="15px"
          background="grey.50"
          borderRadius="8px"
        >
          <Heading fontSize="34px" textAlign={"center"}>
            Getting Started
          </Heading>
          <p
            className="text-whitesmoke font-sub italic"
            style={{
              fontWeight: "bold",
              marginTop: "0.5em",
              marginBottom: "2em",
              textAlign: "center",
            }}
          >
            The best way to learn is to get started
          </p>
          <Text textAlign="left">
            Whether you&apos;re a beginner or an experienced coder, this
            collection provides in-depth insights into algorithms and data
            structures crucial for competitive programming. We&apos;re dedicated
            to expanding our knowledge base by enhancing existing articles and
            adding new ones, all aimed at empowering programmers in their coding
            journey.
          </Text>
        </Container>

        <Link to="/get_started/1">
          <Button
            marginTop="1em"
            marginBottom="0"
            padding="1em"
            height="fit-content"
            background="linear-gradient(180deg, #00A5EC 0%, #007BEC 100%);"
            _hover={{
              background: "linear-gradient(180deg, #2d88dd 0%, #027ee8 100%);",
            }}
            color="#FFFFFF"
          >
            Take me to the articles 🚀
          </Button>
        </Link>

        {contents?.length > 0 && (
          <Flex flexDirection="column" alignItems="center" marginTop="2em">
            {contents.map((level, levelIndex) => (
              <React.Fragment key={levelIndex}>
                <Container
                  width="95vw"
                  style={{
                    background: `#${level.Color}`,
                    color: "#F4FBFF",
                    margin: "0",
                    padding: "1em",
                    cursor: "pointer",
                  }}
                  onClick={() => toggleVisibility(levelIndex)}
                >
                  <Text fontSize="2xl" fontWeight="bold" textAlign="center">
                    {level.Level_title}
                  </Text>
                </Container>
                <AnimatePresence>
                  {visibleContainer === levelIndex && (
                    <motion.div
                      key={levelIndex}
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: "0" }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                        duration: 0.7,
                      }}
                      style={{
                        width: "100%",
                        background: `#${level.Color}`,
                        color: "#F4FBFF",
                        margin: "0",
                        padding: "1em",
                        overflow: "hidden",
                        position: "relative",
                        textAlign: "left",
                        zIndex: 1,
                      }}
                    >
                        <Box mb={4} mt={2}>
                          <Flex justify="space-between">
                            <Text fontSize="sm" fontWeight="bold">Level Progress</Text>
                            <Text fontSize="sm" fontWeight="bold">{getLevelProgress(level)}%</Text>
                          </Flex>
                          <Progress 
                            value={getLevelProgress(level)} 
                            colorScheme="green" 
                            size="sm" 
                            bg="blackAlpha.300" 
                            borderRadius="md" 
                            mt={1} 
                            justifyContent="flex-start"
                            sx={{
                              "& > div": {
                                marginLeft: "0 !important",
                              }
                            }}
                          />
                        </Box>
                      {level?.topic?.map((topic, topicIndex) => (
                        <Box key={topicIndex} marginY="5px">
                          <Flex alignItems="center">
                            <IconButton
                              size="sm"
                              background={`#${level.Color}`}
                              _hover={{
                                background: darkenColor(`#${level.Color}`, 40),
                              }}
                              icon={
                                openTopic ===
                                `level${levelIndex}_topic${topicIndex}` ? (
                                  <ChevronUpIcon />
                                ) : (
                                  <ChevronDownIcon />
                                )
                              }
                              onClick={() =>
                                toggleTopic(levelIndex, topicIndex)
                              }
                              aria-label={
                                openTopic ===
                                `level${levelIndex}_topic${topicIndex}`
                                  ? "Collapse"
                                  : "Expand"
                              }
                            />
                            <Box
                              as="button"
                              onClick={() =>
                                toggleTopic(levelIndex, topicIndex)
                              }
                              _hover={{ cursor: "pointer" }}
                              padding="15px"
                            >
                              <Text
                                fontSize="md"
                                fontWeight="bold"
                                color="#10344F"
                              >
                                {topic.Topic_title}
                              </Text>
                            </Box>
                          </Flex>
                          <Collapse
                            in={
                              openTopic ===
                              `level${levelIndex}_topic${topicIndex}`
                            }
                          >
                            {topic?.subtopic?.map((subtopic, subtopicIndex) => (
                              <Flex
                                align="center"
                                key={subtopicIndex}
                                width="90%"
                                marginLeft="1em"
                                padding="6px"
                                marginY="4px"
                                borderRadius="8px"
                                _hover={{
                                  background: darkenColor(
                                    `#${level.Color}`,
                                    40
                                  ),
                                }}
                              >
                                <Flex 
                                  as="button" 
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleToggle(subtopic.id);
                                  }}
                                  w="20px"
                                  h="20px"
                                  mr={3}
                                  mt="2px"
                                  borderRadius="4px"
                                  border="2px solid"
                                  borderColor={completedSubtopics.includes(subtopic.id) ? "green.400" : "whiteAlpha.600"}
                                  bg={completedSubtopics.includes(subtopic.id) ? "green.400" : "transparent"}
                                  align="center"
                                  justify="center"
                                  cursor="pointer"
                                  transition="all 0.2s"
                                  _hover={{
                                    borderColor: "green.300",
                                    bg: completedSubtopics.includes(subtopic.id) ? "green.300" : "whiteAlpha.200"
                                  }}
                                  flexShrink={0}
                                >
                                  {completedSubtopics.includes(subtopic.id) && (
                                    <CheckIcon w="12px" h="12px" color="white" />
                                  )}
                                </Flex>
                                <Box flex="1" textAlign="left" display="flex" alignItems="center">
                                  <Link to={`/get_started/${subtopic.id}`} style={{ width: "100%" }}>
                                    <Text color="#10344F" fontWeight="bold" fontSize="md" lineHeight="1.2">
                                      {subtopic.sub_topic}
                                    </Text>
                                  </Link>
                                </Box>
                              </Flex>
                            ))}
                          </Collapse>
                        </Box>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </React.Fragment>
            ))}
          </Flex>
        )}
      </Flex>
    );
  }

  return (
    <Flex
      minHeight="92vh"
      margin={0}
      padding="15px"
      mt="8vh"
      width="100%"
      textColor="white"
      flexDirection="column"
      background="gray.800"
      paddingBottom={"50px"}
    >
      <Flex>
        <Container
          textAlign="left"
          marginTop="3vh"
          minWidth="70vw"
          padding="15px"
          background="grey.50"
          borderRadius="8px"
        >
          <Heading fontSize="34px">Getting Started</Heading>
          <p
            className="text-gray-800 font-sub italic"
            style={{
              fontWeight: "bold",
              marginTop: "0.5em",
              marginBottom: "1em",
              color: "whitesmoke",
            }}
          >
            The best way to learn is to get started
          </p>
          <Text textAlign="left">
            Whether you&apos;re a beginner or an experienced coder, this
            collection provides in-depth insights into algorithms and data
            structures crucial for competitive programming. We&apos;re dedicated
            to expanding our knowledge base by enhancing existing articles and
            adding new ones, all aimed at empowering programmers in their coding
            journey.
          </Text>
        </Container>

        <Link to="/get_started/1">
          <Button
            marginTop="1em"
            marginBottom="0"
            padding="1em"
            height="fit-content"
            background="linear-gradient(180deg, #00A5EC 0%, #007BEC 100%);"
            _hover={{
              background: "linear-gradient(180deg, #2d88dd 0%, #027ee8 100%);",
            }}
            color="#FFFFFF"
          >
            Take me to the articles 🚀
          </Button>
        </Link>
      </Flex>
      {loading ? (
        <Loader />
      ) : (
        contents?.length > 0 && (
          <Flex
            flexDirection="row"
            flexWrap="wrap"
            justifyContent="center"
            marginTop="2em"
          >
            {contents.map((level, levelIndex) => (
              <React.Fragment key={levelIndex}>
                <Container
                  width={reduceContainerSize ? "5.5vw" : "8vw"}
                  height="650px"
                  style={{
                    background: `#${level.Color}`,
                    color: "#F4FBFF",
                    margin: "0",
                    padding: "1em",
                    cursor: "pointer",
                  }}
                  onClick={() => toggleVisibility(levelIndex)}
                >
                  <Text
                    fontSize="2xl"
                    fontWeight="bold"
                    style={{
                      transform: "rotate(90deg)",
                      transformOrigin: "center center",
                      whiteSpace: "nowrap",
                      textOrientation: "upright",
                      marginTop: "10em",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {level.Level_title}
                  </Text>
                </Container>
                <AnimatePresence>
                  {visibleContainer === levelIndex && (
                    <motion.div
                      key={levelIndex}
                      initial={{ width: 0 }}
                      animate={{ width: "370px" }}
                      exit={{ width: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                        duration: 0.7,
                      }}
                      style={{
                        height: "650px",
                        background: `#${level.Color}`,
                        color: "#F4FBFF",
                        margin: "0",
                        padding: "1em",
                        overflow: "hidden",
                        position: "relative",
                        textAlign: "left",
                        zIndex: 1,
                      }}
                    >
                        <Box mb={4} mt={2}>
                          <Flex justify="space-between">
                            <Text fontSize="sm" fontWeight="bold">Level Progress</Text>
                            <Text fontSize="sm" fontWeight="bold">{getLevelProgress(level)}%</Text>
                          </Flex>
                          <Progress 
                            value={getLevelProgress(level)} 
                            colorScheme="green" 
                            size="sm" 
                            bg="blackAlpha.300" 
                            borderRadius="md" 
                            mt={1} 
                            justifyContent="flex-start"
                            sx={{
                              "& > div": {
                                marginLeft: "0 !important",
                              }
                            }}
                          />
                        </Box>
                      {level?.topic?.map((topic, topicIndex) => (
                        <Box key={topicIndex} marginY="5px">
                          <Flex alignItems="center">
                            <IconButton
                              size="sm"
                              background={`#${level.Color}`}
                              _hover={{
                                background: darkenColor(`#${level.Color}`, 40),
                              }}
                              icon={
                                openTopic ===
                                `level${levelIndex}_topic${topicIndex}` ? (
                                  <ChevronUpIcon />
                                ) : (
                                  <ChevronDownIcon />
                                )
                              }
                              onClick={() =>
                                toggleTopic(levelIndex, topicIndex)
                              }
                              aria-label={
                                openTopic ===
                                `level${levelIndex}_topic${topicIndex}`
                                  ? "Collapse"
                                  : "Expand"
                              }
                            />
                            <Box
                              as="button"
                              onClick={() =>
                                toggleTopic(levelIndex, topicIndex)
                              }
                              _hover={{ cursor: "pointer" }}
                              padding="15px"
                            >
                              <Text
                                fontSize="md"
                                fontWeight="bold"
                                color="#10344F"
                              >
                                {topic.Topic_title}
                              </Text>
                            </Box>
                          </Flex>
                          <Collapse
                            in={
                              openTopic ===
                              `level${levelIndex}_topic${topicIndex}`
                            }
                          >
                            {topic?.subtopic?.map((subtopic, subtopicIndex) => (
                              <Flex
                                align="center"
                                key={subtopicIndex}
                                width="90%"
                                marginLeft="4em"
                                padding="6px"
                                marginY="4px"
                                borderRadius="8px"
                                _hover={{
                                  background: darkenColor(
                                    `#${level.Color}`,
                                    40
                                  ),
                                }}
                              >
                                <Flex 
                                  as="button" 
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleToggle(subtopic.id);
                                  }}
                                  w="20px"
                                  h="20px"
                                  mr={3}
                                  mt="2px"
                                  borderRadius="4px"
                                  border="2px solid"
                                  borderColor={completedSubtopics.includes(subtopic.id) ? "green.400" : "whiteAlpha.600"}
                                  bg={completedSubtopics.includes(subtopic.id) ? "green.400" : "transparent"}
                                  align="center"
                                  justify="center"
                                  cursor="pointer"
                                  transition="all 0.2s"
                                  _hover={{
                                    borderColor: "green.300",
                                    bg: completedSubtopics.includes(subtopic.id) ? "green.300" : "whiteAlpha.200"
                                  }}
                                  flexShrink={0}
                                >
                                  {completedSubtopics.includes(subtopic.id) && (
                                    <CheckIcon w="12px" h="12px" color="white" />
                                  )}
                                </Flex>
                                <Box flex="1" textAlign="left" display="flex" alignItems="center">
                                  <Link to={`/get_started/${subtopic.id}`} style={{ width: "100%" }}>
                                    <Text color="#10344F" fontWeight="bold" fontSize="md" lineHeight="1.2">
                                      {subtopic.sub_topic}
                                    </Text>
                                  </Link>
                                </Box>
                              </Flex>
                            ))}
                          </Collapse>
                        </Box>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </React.Fragment>
            ))}
          </Flex>
        )
      )}
    </Flex>
  );
};

export default ContentsPage;
