import data from '../test-data/orangehrm.json';

export const testData = data;
export const admin = {
  username: process.env.ORANGEHRM_USERNAME ?? data.validUser.username,
  password: process.env.ORANGEHRM_PASSWORD ?? data.validUser.password,
};
