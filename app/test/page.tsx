'use client';

import React, { useState } from 'react';
import { AccessibleButton } from '@/components/AccessibleButton';
import { AccessibleModal, ConfirmationModal, AlertModal, useModal } from '@/components/AccessibleModal';
import { AccessibleTable, Column } from '@/components/AccessibleTable';
import { AccessibleNavigation, AccessibleBreadcrumb, AccessibleTabNavigation } from '@/components/AccessibleNavigation';
import { Form, FormField, FormLabel, FormInput, FormTextarea, FormSelect, FormCheckbox, FormRadioGroup, FormGroup } from '@/components/AccessibleForm';
import { LazyImage } from '@/components/LazyImage';
import { ResponsiveVideo } from '@/components/ResponsiveVideo';
import { LoadingSpinner, CardSkeleton, TableSkeleton } from '@/components/LoadingSpinner';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Home, Settings, Users, BarChart, Shield, AlertTriangle, CheckCircle, Info } from 'lucide-react';

// Sample data for testing
const sampleTableData = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Inactive' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Moderator', status: 'Active' },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'User', status: 'Active' },
  { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', role: 'Admin', status: 'Inactive' },
];

const tableColumns: Column[] = [
  { key: 'name', header: 'Name', sortable: true, searchable: true },
  { key: 'email', header: 'Email', sortable: true, searchable: true },
  { key: 'role', header: 'Role', sortable: true },
  { 
    key: 'status', 
    header: 'Status', 
    sortable: true,
    render: (value) => (
      <span className={`px-2 py-1 rounded-full text-xs ${
        value === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
      }`}>
        {value}
      </span>
    )
  },
];

const navItems = [
  { id: 'home', label: 'Home', href: '/dashboard', icon: Home },
  { 
    id: 'users', 
    label: 'Users', 
    icon: Users,
    children: [
      { id: 'all-users', label: 'All Users', href: '/dashboard/users' },
      { id: 'add-user', label: 'Add User', href: '/dashboard/users/add' },
    ]
  },
  { id: 'reports', label: 'Reports', href: '/dashboard/reports', icon: BarChart, badge: 3 },
  { id: 'settings', label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

const breadcrumbItems = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Testing', href: '/test' },
  { label: 'Component Tests' },
];

const tabItems = [
  { id: 'buttons', label: 'Buttons', content: <ButtonTests /> },
  { id: 'forms', label: 'Forms', content: <FormTests /> },
  { id: 'tables', label: 'Tables', content: <TableTests /> },
  { id: 'media', label: 'Media', content: <MediaTests /> },
  { id: 'loading', label: 'Loading States', content: <LoadingTests /> },
];

function ButtonTests() {
  const [loading, setLoading] = useState(false);

  const handleAsyncAction = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLoading(false);
  };

  return (
    <div className="space-y-lg-em">
      <h3 className="text-lg-rem font-semibold">Button Variants</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md-em">
        <div className="space-y-sm-em">
          <h4 className="font-medium">Primary Buttons</h4>
          <AccessibleButton variant="primary" size="sm">Small Primary</AccessibleButton>
          <AccessibleButton variant="primary" size="md">Medium Primary</AccessibleButton>
          <AccessibleButton variant="primary" size="lg">Large Primary</AccessibleButton>
        </div>

        <div className="space-y-sm-em">
          <h4 className="font-medium">Secondary Buttons</h4>
          <AccessibleButton variant="secondary" size="sm">Small Secondary</AccessibleButton>
          <AccessibleButton variant="secondary" size="md">Medium Secondary</AccessibleButton>
          <AccessibleButton variant="secondary" size="lg">Large Secondary</AccessibleButton>
        </div>

        <div className="space-y-sm-em">
          <h4 className="font-medium">Outline Buttons</h4>
          <AccessibleButton variant="outline" size="sm">Small Outline</AccessibleButton>
          <AccessibleButton variant="outline" size="md">Medium Outline</AccessibleButton>
          <AccessibleButton variant="outline" size="lg">Large Outline</AccessibleButton>
        </div>

        <div className="space-y-sm-em">
          <h4 className="font-medium">Ghost Buttons</h4>
          <AccessibleButton variant="ghost" size="sm">Small Ghost</AccessibleButton>
          <AccessibleButton variant="ghost" size="md">Medium Ghost</AccessibleButton>
          <AccessibleButton variant="ghost" size="lg">Large Ghost</AccessibleButton>
        </div>

        <div className="space-y-sm-em">
          <h4 className="font-medium">Destructive Buttons</h4>
          <AccessibleButton variant="destructive" size="sm">Small Destructive</AccessibleButton>
          <AccessibleButton variant="destructive" size="md">Medium Destructive</AccessibleButton>
          <AccessibleButton variant="destructive" size="lg">Large Destructive</AccessibleButton>
        </div>

        <div className="space-y-sm-em">
          <h4 className="font-medium">Special States</h4>
          <AccessibleButton variant="primary" disabled>Disabled Button</AccessibleButton>
          <AccessibleButton 
            variant="primary" 
            loading={loading}
            onClick={handleAsyncAction}
          >
            {loading ? 'Loading...' : 'Async Action'}
          </AccessibleButton>
          <AccessibleButton variant="primary" icon={Shield}>With Icon</AccessibleButton>
        </div>
      </div>
    </div>
  );
}

function FormTests() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    role: '',
    notifications: false,
    theme: 'light',
  });

  const radioOptions = [
    { value: 'light', label: 'Light Theme' },
    { value: 'dark', label: 'Dark Theme' },
    { value: 'auto', label: 'Auto Theme' },
  ];

  return (
    <div className="space-y-lg-em">
      <h3 className="text-lg-rem font-semibold">Form Components</h3>
      
      <Form className="max-w-2xl">
        <FormGroup legend="Personal Information" description="Please provide your basic information">
          <FormField>
            <FormLabel htmlFor="name" required>Full Name</FormLabel>
            <FormInput
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter your full name"
              helperText="This will be displayed on your profile"
            />
          </FormField>

          <FormField>
            <FormLabel htmlFor="email" required>Email Address</FormLabel>
            <FormInput
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              placeholder="Enter your email address"
              error={formData.email && !formData.email.includes('@')}
              helperText={formData.email && !formData.email.includes('@') ? 'Please enter a valid email address' : 'We will never share your email'}
            />
          </FormField>
        </FormGroup>

        <FormGroup legend="Additional Information">
          <FormField>
            <FormLabel htmlFor="role">Role</FormLabel>
            <FormSelect
              id="role"
              value={formData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
              placeholder="Select your role"
            >
              <option value="admin">Administrator</option>
              <option value="user">User</option>
              <option value="moderator">Moderator</option>
            </FormSelect>
          </FormField>

          <FormField>
            <FormLabel htmlFor="message">Message</FormLabel>
            <FormTextarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              placeholder="Enter your message"
              helperText="Maximum 500 characters"
            />
          </FormField>

          <FormCheckbox
            id="notifications"
            label="Enable email notifications"
            checked={formData.notifications}
            onChange={(e) => setFormData(prev => ({ ...prev, notifications: e.target.checked }))}
            helperText="You can change this setting later"
          />

          <FormRadioGroup
            name="theme"
            options={radioOptions}
            value={formData.theme}
            onChange={(value) => setFormData(prev => ({ ...prev, theme: value }))}
            helperText="Choose your preferred theme"
          />
        </FormGroup>

        <div className="flex gap-sm-em">
          <AccessibleButton type="submit" variant="primary">Submit Form</AccessibleButton>
          <AccessibleButton type="button" variant="outline">Cancel</AccessibleButton>
        </div>
      </Form>
    </div>
  );
}

function TableTests() {
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  const handleRowSelect = (index: number, selected: boolean) => {
    setSelectedRows(prev => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(index);
      } else {
        newSet.delete(index);
      }
      return newSet;
    });
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectAll(selected);
    if (selected) {
      setSelectedRows(new Set(sampleTableData.map((_, index) => index)));
    } else {
      setSelectedRows(new Set());
    }
  };

  return (
    <div className="space-y-lg-em">
      <h3 className="text-lg-rem font-semibold">Table Components</h3>
      
      <AccessibleTable
        data={sampleTableData}
        columns={tableColumns}
        caption="User management table with sorting and search functionality"
        selectedRows={selectedRows}
        onRowSelect={handleRowSelect}
        selectAll={selectAll}
        onSelectAll={handleSelectAll}
        onRowClick={(row) => console.log('Row clicked:', row)}
      />
    </div>
  );
}

function MediaTests() {
  return (
    <div className="space-y-lg-em">
      <h3 className="text-lg-rem font-semibold">Media Components</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-lg-em">
        <div>
          <h4 className="font-medium mb-md-em">Responsive Images</h4>
          <LazyImage
            src="https://picsum.photos/400/300"
            alt="Sample responsive image"
            aspectRatio="4/3"
            objectFit="cover"
            className="rounded-lg"
          />
        </div>

        <div>
          <h4 className="font-medium mb-md-em">Responsive Video</h4>
          <ResponsiveVideo
            src="https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4"
            aspectRatio="16/9"
            controls
            className="rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}

function LoadingTests() {
  const [showSpinner, setShowSpinner] = useState(false);

  return (
    <div className="space-y-lg-em">
      <h3 className="text-lg-rem font-semibold">Loading States</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg-em">
        <div>
          <h4 className="font-medium mb-md-em">Loading Spinners</h4>
          <div className="space-y-md-em">
            <LoadingSpinner size="sm" text="Small spinner" />
            <LoadingSpinner size="md" text="Medium spinner" />
            <LoadingSpinner size="lg" text="Large spinner" />
            <AccessibleButton 
              onClick={() => setShowSpinner(!showSpinner)}
              variant="outline"
            >
              Toggle Full Screen Spinner
            </AccessibleButton>
            {showSpinner && <LoadingSpinner overlay />}
          </div>
        </div>

        <div>
          <h4 className="font-medium mb-md-em">Card Skeleton</h4>
          <CardSkeleton />
        </div>

        <div>
          <h4 className="font-medium mb-md-em">Table Skeleton</h4>
          <TableSkeleton rows={3} columns={4} />
        </div>
      </div>
    </div>
  );
}

export default function TestPage() {
  const [activeTab, setActiveTab] = useState('buttons');
  const modal = useModal();
  const confirmModal = useModal();
  const alertModal = useModal();

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 p-lg-em">
        <div className="max-w-7xl mx-auto space-y-xl-em">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-sm p-lg-em">
            <h1 className="text-3xl-rem font-bold text-gray-900 mb-md-em">
              Component Testing Suite
            </h1>
            <p className="text-gray-600 mb-lg-em">
              Comprehensive testing of all accessible components across different screen sizes and browsers.
            </p>
            
            <AccessibleBreadcrumb items={breadcrumbItems} />
          </div>

          {/* Navigation Test */}
          <div className="bg-white rounded-lg shadow-sm p-lg-em">
            <h2 className="text-xl-rem font-semibold mb-md-em">Navigation Components</h2>
            <AccessibleNavigation 
              items={navItems}
              orientation="horizontal"
              variant="primary"
            />
          </div>

          {/* Modal Tests */}
          <div className="bg-white rounded-lg shadow-sm p-lg-em">
            <h2 className="text-xl-rem font-semibold mb-md-em">Modal Components</h2>
            <div className="flex gap-sm-em">
              <AccessibleButton onClick={modal.openModal} variant="primary">
                Open Modal
              </AccessibleButton>
              <AccessibleButton onClick={confirmModal.openModal} variant="outline">
                Open Confirmation
              </AccessibleButton>
              <AccessibleButton onClick={alertModal.openModal} variant="secondary">
                Open Alert
              </AccessibleButton>
            </div>

            <AccessibleModal
              isOpen={modal.isOpen}
              onClose={modal.closeModal}
              title="Sample Modal"
              description="This is a test modal to demonstrate accessibility features"
            >
              <div className="space-y-md-em">
                <p>This modal demonstrates proper focus management, keyboard navigation, and ARIA attributes.</p>
                <div className="flex gap-sm-em">
                  <AccessibleButton variant="primary">Primary Action</AccessibleButton>
                  <AccessibleButton variant="outline" onClick={modal.closeModal}>
                    Close
                  </AccessibleButton>
                </div>
              </div>
            </AccessibleModal>

            <ConfirmationModal
              isOpen={confirmModal.isOpen}
              onClose={confirmModal.closeModal}
              onConfirm={() => {
                console.log('Confirmed!');
                confirmModal.closeModal();
              }}
              title="Confirm Action"
              message="Are you sure you want to perform this action? This cannot be undone."
              variant="destructive"
            />

            <AlertModal
              isOpen={alertModal.isOpen}
              onClose={alertModal.closeModal}
              title="Information"
              message="This is an informational alert message."
              type="info"
            />
          </div>

          {/* Tab Navigation with Component Tests */}
          <div className="bg-white rounded-lg shadow-sm p-lg-em">
            <h2 className="text-xl-rem font-semibold mb-md-em">Component Tests</h2>
            <AccessibleTabNavigation
              tabs={tabItems}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              variant="default"
            />
          </div>

          {/* Responsive Test Grid */}
          <div className="bg-white rounded-lg shadow-sm p-lg-em">
            <h2 className="text-xl-rem font-semibold mb-md-em">Responsive Layout Test</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-md-em">
              {Array.from({ length: 12 }, (_, i) => (
                <div 
                  key={i}
                  className="bg-primary-100 p-md-em rounded-lg text-center text-primary-800 font-medium"
                >
                  Grid Item {i + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Accessibility Features Test */}
          <div className="bg-white rounded-lg shadow-sm p-lg-em">
            <h2 className="text-xl-rem font-semibold mb-md-em">Accessibility Features</h2>
            <div className="space-y-md-em">
              <div className="p-md-em bg-blue-50 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-sm-em">Screen Reader Support</h3>
                <p className="text-blue-800 text-sm-rem">
                  All components include proper ARIA labels, roles, and live regions for screen reader compatibility.
                </p>
              </div>
              
              <div className="p-md-em bg-green-50 rounded-lg">
                <h3 className="font-medium text-green-900 mb-sm-em">Keyboard Navigation</h3>
                <p className="text-green-800 text-sm-rem">
                  Navigate through all interactive elements using Tab, Arrow keys, Enter, and Space.
                </p>
              </div>
              
              <div className="p-md-em bg-purple-50 rounded-lg">
                <h3 className="font-medium text-purple-900 mb-sm-em">Focus Management</h3>
                <p className="text-purple-800 text-sm-rem">
                  Enhanced focus indicators and proper focus trapping in modals and dropdowns.
                </p>
              </div>
              
              <div className="p-md-em bg-yellow-50 rounded-lg">
                <h3 className="font-medium text-yellow-900 mb-sm-em">Color Contrast</h3>
                <p className="text-yellow-800 text-sm-rem">
                  All text meets WCAG AA contrast requirements (4.5:1 for normal text, 3:1 for large text).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}