import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Layout, Hero, About, Jobs, Featured, Projects, Contact } from '@components';

// The original home page (2023 design), unchanged. Its sections live in src/components.
const StyledMainContainer = styled.main`
  counter-reset: section;
`;

const ClassicHome = ({ location }) => (
  <Layout location={location}>
    <StyledMainContainer className="fillHeight">
      <Hero />
      <About />
      <Jobs />
      <Featured />
      <Projects />
      <Contact />
    </StyledMainContainer>
  </Layout>
);

ClassicHome.propTypes = {
  location: PropTypes.object.isRequired,
};

export default ClassicHome;
