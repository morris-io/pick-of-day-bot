import styled from 'styled-components'
import Layout from '../components/Layout'

const PageWrapper = styled.div`
  min-height: calc(100vh - 160px);
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9fafb;
  padding: 1rem;
`

const Card = styled.div`
  background: #ffffff;
  padding: 2rem;
  border-radius: 0.75rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  width: 100%;
  max-width: 500px;
  text-align: center;
`

const Title = styled.h1`
  font-size: 1.75rem;
  color: #374151;
  margin-bottom: 1rem;
`

const Message = styled.p`
  font-size: 1rem;
  color: #4b5563;
  margin-bottom: 2rem;
  line-height: 1.5;
`

const Button = styled.a`
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: #4f46e5;
  color: white;
  font-size: 1rem;
  font-weight: 500;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.2s;
  &:hover {
    background: #4338ca;
  }
`

export default function IframeWarning() {
  const officialSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://PickofDayBot.com';

  return (
    <Layout>
      <PageWrapper>
        <Card>
          <Title>Checkout Unavailable in Frame</Title>
          <Message>
            Due to iframe limitations, Stripe is unavailable on this portfolio link.
            <br /><br />
            Please go to the official PickofDayBot.com website.
          </Message>
        </Card>
      </PageWrapper>
    </Layout>
  )
}