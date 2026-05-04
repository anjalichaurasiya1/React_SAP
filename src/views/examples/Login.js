import React, { useState } from "react";
import "../examples/login.css";  
import { useHistory  } from "react-router-dom";
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  FormGroup,
  Form,
  Input,
  InputGroupAddon,
  InputGroupText,
  InputGroup,
  Row,
  Col,
} from "reactstrap";

const Login = () => {
  const history = useHistory();

  // state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [level, setLevel] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5009/api/Login/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          level,
          mode: "ACTIVE", // required by API
        }),
      });

      const data = await res.json();

      if (res.status === 200 && data.token) {
          // STORE TOKEN + USER INFO
          localStorage.setItem("token", data.token);
          localStorage.setItem("userId", data.userId);
          localStorage.setItem("username", data.username);
          localStorage.setItem("level", data.level);
          localStorage.setItem("department", data.level); 

// ⭐ IMPORTANT: small delay
setTimeout(() => {
  history.push("/admin/index");
}, 100);
      } else {
        alert(data.message || "Invalid login");
      }
    } catch (error) {
      console.error(error);
      alert("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Col lg="5" md="7" sm="9" xs="11">
    <Card className="bg-secondary shadow border-0 login-card">
      <CardHeader className="bg-transparent pb-5 text-center">
          <small>Sign in</small>
        </CardHeader>

         <CardBody className="px-lg-5 py-lg-5">
          <Form onSubmit={handleLogin}>

            {/* Username */}
            <FormGroup className="mb-3">
              <InputGroup className="input-group-alternative">
                <InputGroupAddon addonType="prepend">
                  <InputGroupText>
                    <i className="ni ni-single-02" />
                  </InputGroupText>
                </InputGroupAddon>
               <Input
  placeholder="Username"
  type="text"
  autoComplete="username"
  value={username}
  onChange={(e) => setUsername(e.target.value)}
  required
/>
              </InputGroup>
            </FormGroup>

            {/* Password */}
            <FormGroup className="mb-3">
              <InputGroup className="input-group-alternative">
                <InputGroupAddon addonType="prepend">
                  <InputGroupText>
                    <i className="ni ni-lock-circle-open" />
                  </InputGroupText>
                </InputGroupAddon>
               <Input
  placeholder="Password"
  type="password"
  autoComplete="current-password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  required
/>
              </InputGroup>
            </FormGroup>

            {/* Level Dropdown */}
            <FormGroup className="mb-3">
              <Input
                type="select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                required
              >
                <option value="">Select Level</option>
                <option value="Admin">Admin</option>
                <option value="App User">App User</option>
                <option value="Bhiwandi User">Bhiwandi User</option>
                <option value="Contractor">Contractor</option>
                <option value="Despatch">Despatch</option>
                <option value="Export">Export</option>
                <option value=" Finance"> Finance</option>
                <option value="General">General</option>
                <option value="General Lower Parel">General Lower Parel</option>
                <option value="IT">IT</option>
                <option value="Management">Management</option>
                <option value="Marketing">Marketing</option>
                <option value="PROCUREMENT">PROCUREMENT</option>
                <option value="Production">Production</option>
                <option value="Reception">Reception</option>
                <option value="SAP CTP">SAP CTP</option>
                <option value="VASAI USER">VASAI USER</option>
                <option value="WAREHOUSE ADMIN">WAREHOUSE ADMIN</option>
                <option value="YCMOU">YCMOU</option>

              </Input>
            </FormGroup>

            {/* Submit */}
            <div className="text-center">
              <Button color="primary" type="submit" disabled={loading} className="login-btn">
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </div>
          </Form>
        </CardBody>
      </Card>

      <Row className="mt-3">
        <Col xs="6">
          <small className="text-light">Forgot password?</small>
        </Col>
        <Col className="text-right" xs="6">
          <small className="text-light">Create new account</small>
        </Col>
      </Row>
    </Col>
 
  );
};

export default Login;
