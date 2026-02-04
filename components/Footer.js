import Link from 'next/link';
import styled from 'styled-components';

const FooterWrapper = styled.footer`
  padding: 2rem 1rem;
  background: #ffffff;
  border-top: 1px solid #e5e7eb;
  text-align: center;
`;

const FooterLinks = styled.div`
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  margin-top: 0.5rem;
`;

const StyledLink = styled.a`
  font-size: 0.85rem;
  color: #6b7280;
  text-decoration: none;
  &:hover { color: #111827; }
`;

const Copyright = styled.p`
  font-size: 0.85rem;
  color: #9ca3af;
`;

export default function Footer() {
  return (
    <FooterWrapper>
      <Copyright>© {new Date().getFullYear()} Pickofdaybot. All rights reserved.</Copyright>
      <FooterLinks>
        <Link href="/terms-of-service" passHref legacyBehavior>
          <StyledLink>Terms of Service</StyledLink>
        </Link>
        <Link href="/privacy-policy" passHref legacyBehavior>
          <StyledLink>Privacy Policy</StyledLink>
        </Link>
        <StyledLink href="mailto:support@pickofdaybot.com">Contact Support</StyledLink>
      </FooterLinks>
    </FooterWrapper>
  );
}