import ForgetPasswordClient from './ForgetPasswordClient';

export async function generateStaticParams() {
  return [{ token: '0' }];
}

export default function ForgetPasswordPage({ params }: { params: { token: string } }) {
  return <ForgetPasswordClient token={params.token} />;
}

