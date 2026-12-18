import InvitationDetails from '@/features/workspaces/components/InvitationDetails';

interface InvitationPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function InvitationPage({ params }: InvitationPageProps) {
  const { token } = await params;

  return <InvitationDetails token={token} />;
}
