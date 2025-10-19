const awsconfig = {
  Auth: {
    Cognito: {
      region: "us-east-1",
      userPoolId: "us-east-1_jQtPF6hkN",
      userPoolClientId: "63dgkqlco6hm56s7amb54mic4g",
      loginWith: {
        email: false,
        phone: false,
        username: true
      }
    }
  }
};

export default awsconfig;