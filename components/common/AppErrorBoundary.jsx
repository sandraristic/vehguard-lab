import { Component } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

export class AppErrorBoundary extends Component {
  state = {
    failed: false,
  };

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }

    return (
      <Box component="main">
        <Typography component="h1" variant="inherit">
          Something went wrong
        </Typography>

        <Typography component="p" variant="body2">
          Reload the application to resume. Saved experiments remain in IndexedDB.
        </Typography>

        <Button variant="contained" onClick={this.handleReload}>
          Reload application
        </Button>
      </Box>
    );
  }
}
