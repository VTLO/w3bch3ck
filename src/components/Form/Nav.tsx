import styled from 'styled-components';

import { StyledCard } from 'components/Form/Card';
import Heading from 'components/Form/Heading';
import colors from 'styles/colors';
import { ReactNode } from 'react';

const Header = styled(StyledCard)`
  margin: 1rem auto;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  padding: 0.5rem 1rem;
  align-items: center;
  width: 95vw;
`;

const Nav = (props: { children?: ReactNode}) => {
  return (
    <Header as="header">
    <Heading color={colors.primary} size="large">
      <img width="44" src="/logo.svg" alt="" style={{ verticalAlign: 'middle', marginRight: '0.6rem' }} />
      <a href="/" style={{ letterSpacing: '0.45em', fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600, fontSize: '0.9em' }}>W3BCH3CK</a>
    </Heading>
      {props.children && props.children}
  </Header>
  );
};

export default Nav;
