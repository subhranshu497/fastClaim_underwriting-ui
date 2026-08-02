// No auth endpoint exists in spec/claims_v1.yaml yet, so this simulates the
// login round-trip against a small local directory. Swap the body of
// `login` for a real POST /api/v1/auth/login call once the backend exposes one.
const DEMO_USERS = [
  { username: 'underwriter', password: 'password123', name: 'Manu Upadhayay', role: 'Senior Underwriter' },
  { username: 'manu', password: 'manu', name: 'Manu Upadhayay', role: 'Senior Underwriter' },
  { username: 'subh', password: 'subh', name: 'Subhranshu Mohapatra', role: 'Underwriter' },
]

export function login({ username, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = DEMO_USERS.find(
        (candidate) => candidate.username === username.trim() && candidate.password === password
      )
      if (!user) {
        reject(new Error('Invalid username or password. Try "demo" / "demo1234".'))
        return
      }
      resolve({ username: user.username, name: user.name, role: user.role })
    }, 500)
  })
}