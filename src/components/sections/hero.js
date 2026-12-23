import React from 'react';
import styled, { keyframes } from 'styled-components';
// import { email } from '@config';

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const StyledHeroSection = styled.section`
  ${({ theme }) => theme.mixins.flexCenter};
  flex-direction: column;
  align-items: flex-start;
  min-height: 100vh;
  /* Keep the intro clear of the fixed nav bar when the screen is short
     enough for the centred text to reach the top */
  padding: var(--nav-height) 0 0;

  @media (max-width: 480px) and (min-height: 700px) {
    padding-bottom: 10vh;
  }

  h1 {
    margin: 0 0 30px 4px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: clamp(var(--fz-sm), 5vw, var(--fz-md));
    font-weight: 400;

    @media (max-width: 480px) {
      margin: 0 0 20px 2px;
    }
  }

  h3 {
    margin-top: 10px;
    color: var(--slate);
    line-height: 0.9;
  }

  p {
    margin: 20px 0 0;
    max-width: 540px;
  }

  .resume-link {
    ${({ theme }) => theme.mixins.bigButton};
    margin-top: 50px;
  }

  /* The intro text is in the page from the first paint and fades in quickly.
     People who ask for reduced motion see it with no animation. */
  @media (prefers-reduced-motion: no-preference) {
    .hero-item {
      animation: ${fadeUp} 0.5s cubic-bezier(0.645, 0.045, 0.355, 1) both;
    }
  }
`;

const Hero = () => {
  const one = <h1>Hi, my name is</h1>;
  const two = <h2 className="big-heading">Ayush Jain.</h2>;
  const three = (
    <h3 className="big-heading">Building scalable LLM apps that hold up in production.</h3>
  );
  const four = (
    <>
      <p>
        I’m a senior engineer with 6+ years across GenAI, backend and data engineering, specializing
        in LLM apps with evals, event-driven APIs and big data processing. Currently, I’m a Senior
        Software Engineer at{' '}
        <a href="https://careers.walmart.com/technology" target="_blank" rel="noreferrer">
          Walmart Global Tech
        </a>
        , leading the engineering of an AI-powered insights product used by 500+ people.
      </p>
    </>
  );
  const five = (
    <a className="resume-link" href="/resume.pdf" target="_blank" rel="noreferrer">
      Here’s my resume!
    </a>
  );

  const items = [one, two, three, four, five];

  return (
    <StyledHeroSection>
      {items.map((item, i) => (
        <div key={i} className="hero-item" style={{ animationDelay: `${i * 80}ms` }}>
          {item}
        </div>
      ))}
    </StyledHeroSection>
  );
};

export default Hero;
