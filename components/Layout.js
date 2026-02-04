import styled from 'styled-components'
import Link from 'next/link'
import Footer from './Footer'
import { useState, useRef, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/router'

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh; 
`

const Nav = styled.nav`
  position: relative;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 1rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`

const Brand = styled.a`
  text-decoration: none;
  cursor: pointer;
  display: flex;
  align-items: center;

  img {
    height: 56px; 
    width: auto;
  }
`

const RightSide = styled.div`
  display: flex;
  align-items: center;
  gap: .7rem;
`

const PlainLink = styled(Link)`
  color: #555;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 500;
  &:hover { color: #111; }
`

const MenuButton = styled.button`
  background: #4f46e5;
  color: #fff;
  border: 0;
  border-radius: 0.5rem;
  padding: 0.5rem 0.85rem;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  &:hover { background: #4338ca; }
`

const Caret = styled.span`
  display: inline-block;
  transition: transform 0.15s ease;
  transform: ${({ open }) => (open ? 'rotate(180deg)' : 'rotate(0deg)')};
`

const MenuWrap = styled.div`
  position: relative;
`

const Dropdown = styled.div`
  position: absolute;
  right: 0;
  top: 110%;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  width: 240px;
  padding: 0.5rem;
  z-index: 50;
`

const Item = styled(Link)`
  display: block;
  padding: 0.65rem 0.75rem;
  border-radius: 0.5rem;
  color: #374151;
  text-decoration: none;
  font-weight: 500;
  &:hover { background: #f3f4f6; color: #111827; }
`

const Divider = styled.div`
  height: 1px;
  background: #e5e7eb;
  margin: 0.5rem 0;
`

const Main = styled.main`
  width: 100%; 
  max-width: 48rem;
  margin: 2rem auto;
  padding: 0 1rem;
  flex: 1 0 auto; 
`

export default function Layout({ children }) {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const router = useRouter()

  const isAdmin = session?.user?.role === 'admin'
  const isAuthed = !!session?.user

  const handleIframeNav = (e) => {
    if (typeof window !== 'undefined' && window.self !== window.top) {
      e.preventDefault();
      router.push('/dashboard');
    }
  }

  useEffect(() => {
    function onClickAway(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickAway)
    return () => document.removeEventListener('mousedown', onClickAway)
  }, [])

  return (
    <PageContainer>
      <Nav>
        <Link href="/" passHref legacyBehavior>
          <Brand>
            <img src="/logo.png" alt="Pick of Day Bot Logo" />
          </Brand>
        </Link>

        <RightSide>
          {!isAuthed && (
            <>
              <PlainLink href="/dashboard">Dashboard</PlainLink>
              <PlainLink href="/login" onClick={handleIframeNav}>Login</PlainLink>
            </>
          )}

          {isAuthed && (
            <>
              <PlainLink href="/dashboard">Dashboard</PlainLink>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                style={{
                  background: 'transparent',
                  border: 0,
                  color: '#555',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                Logout
              </button>
            </>
          )}

          <MenuWrap ref={ref}>
            <MenuButton onClick={() => setOpen(v => !v)}>
              Menu <Caret open={open}>▾</Caret>
            </MenuButton>
            {open && (
              <Dropdown>
                <Item href="/account" onClick={handleIframeNav}>Account</Item>
                <Item href="/blog">Blog</Item>
                <Item href="/faq">FAQ</Item>
                <Item href="/terms-of-service">Terms of Service</Item>
                <Item href="/privacy-policy">Privacy Policy</Item>

                {isAdmin && (
                  <>
                    <Divider />
                    <Item href="/admin">Admin</Item>
                  </>
                )}
              </Dropdown>
            )}
          </MenuWrap>
        </RightSide>
      </Nav>

      <Main>{children}</Main>
      <Footer />
    </PageContainer> 
  )
}