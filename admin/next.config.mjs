const apiUrl=new URL(process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000');

export default {
  async rewrites(){
    return [{
      source:'/api/backend/:path*',
      destination:`${apiUrl.origin}/:path*`
    }];
  }
};
