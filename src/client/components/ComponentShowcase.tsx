import { createSignal, Show } from 'solid-js';
import './ComponentShowcase.css';

export function ComponentShowcase() {
	const [selectedAlert, setSelectedAlert] = createSignal<string | null>(null);
	const [modalOpen, setModalOpen] = createSignal(false);
	const [inputValue, setInputValue] = createSignal('');
	const [selectValue, setSelectValue] = createSignal('option1');
	const [checkboxValue, setCheckboxValue] = createSignal(false);
	const [activeExample, setActiveExample] = createSignal<string | null>(null);

	return (
		<div class="component-showcase">
			<header class="showcase-header">
				<h1>ServiceNow Component Showcase</h1>
				<p class="showcase-subtitle">
					Demonstrating the ServiceNow Web Components available through the isomorphic-rollup-plugin
				</p>
			</header>

			<section class="showcase-section">
				<h2 class="section-title">Buttons</h2>
				<p class="section-description">
					ServiceNow buttons with various variants, sizes, and states. These are rendered via <code>&lt;now-button&gt;</code> web components.
				</p>
				<div class="component-grid">
					<div class="component-item">
						<h4>Primary Button</h4>
						<now-button label="Primary Action" variant="primary" />
					</div>
					<div class="component-item">
						<h4>Secondary Button</h4>
						<now-button label="Secondary Action" variant="secondary" />
					</div>
					<div class="component-item">
						<h4>Tertiary Button</h4>
						<now-button label="Tertiary Action" variant="tertiary" />
					</div>
					<div class="component-item">
						<h4>Danger Button</h4>
						<now-button label="Delete Action" variant="danger" />
					</div>
					<div class="component-item">
						<h4>Large Button</h4>
						<now-button label="Large Primary" variant="primary" size="lg" />
					</div>
					<div class="component-item">
						<h4>Button with Icon</h4>
						<now-button label="Settings" icon="gear-fill" variant="secondary" />
					</div>
					<div class="component-item">
						<h4>Disabled Button</h4>
						<now-button label="Disabled" disabled />
					</div>
					<div class="component-item">
						<h4>Loading Button</h4>
						<now-button label="Loading..." loading />
					</div>
				</div>
			</section>

			<section class="showcase-section">
				<h2 class="section-title">Form Controls</h2>
				<p class="section-description">
					Interactive form elements including inputs, selects, and checkboxes for user data entry.
				</p>
				<div class="form-grid">
					<div class="form-item">
						<h4>Text Input</h4>
						<now-input
							placeholder="Enter text here..."
							onInput={(e: any) => setInputValue(e.target.value)}
							value={inputValue()}
						/>
						<p class="form-value">Current value: {inputValue()}</p>
					</div>

					<div class="form-item">
						<h4>Select Dropdown</h4>
						<now-select
							onChange={(e: any) => setSelectValue(e.target.value)}
							value={selectValue()}
						>
							<option value="option1">Option 1</option>
							<option value="option2">Option 2</option>
							<option value="option3">Option 3</option>
						</now-select>
						<p class="form-value">Selected: {selectValue()}</p>
					</div>

					<div class="form-item">
						<h4>Checkbox</h4>
						<label class="checkbox-wrapper">
							<now-checkbox
								checked={checkboxValue()}
								onChange={(e: any) => setCheckboxValue(e.target.checked)}
							/>
							<span>Enable feature</span>
						</label>
						<p class="form-value">Checked: {checkboxValue() ? 'Yes' : 'No'}</p>
					</div>

					<div class="form-item">
						<h4>Disabled Input</h4>
						<now-input placeholder="Disabled field" disabled />
					</div>
				</div>
			</section>

			<section class="showcase-section">
				<h2 class="section-title">Alerts & Status Indicators</h2>
				<p class="section-description">
					Notifications and status components for communicating important information to users.
				</p>
				<div class="alert-grid">
					<div class="alert-item">
						<h4>Info Alert</h4>
						<now-alert
							severity="info"
							title="Information"
							message="This is an informational message"
						/>
					</div>
					<div class="alert-item">
						<h4>Success Alert</h4>
						<now-alert
							severity="success"
							title="Success"
							message="Operation completed successfully"
						/>
					</div>
					<div class="alert-item">
						<h4>Warning Alert</h4>
						<now-alert
							severity="warning"
							title="Warning"
							message="Please review this information carefully"
						/>
					</div>
					<div class="alert-item">
						<h4>Error Alert</h4>
						<now-alert
							severity="error"
							title="Error"
							message="An error occurred while processing your request"
						/>
					</div>
				</div>

				<div class="badge-section">
					<h3>Status Badges</h3>
					<div class="badge-grid">
						<now-badge label="Active" status="success" />
						<now-badge label="Pending" status="warning" />
						<now-badge label="Inactive" status="neutral" />
						<now-badge label="Error" status="error" />
						<now-badge label="Info" status="info" />
					</div>
				</div>
			</section>

			<section class="showcase-section">
				<h2 class="section-title">Cards & Containers</h2>
				<p class="section-description">
					Container components for organizing and displaying grouped content.
				</p>
				<div class="card-grid">
					<now-card>
						<div slot="header">
							<h4>Card Title</h4>
						</div>
						<div slot="body">
							<p>This is the main content area of the card. Cards are useful for organizing related information.</p>
						</div>
						<div slot="footer">
							<now-button label="Learn More" variant="tertiary" />
						</div>
					</now-card>

					<now-card>
						<div slot="header">
							<h4>Feature Card</h4>
						</div>
						<div slot="body">
							<p>Cards can be used to highlight features or display grouped data in an organized manner.</p>
							<ul>
								<li>Feature 1</li>
								<li>Feature 2</li>
								<li>Feature 3</li>
							</ul>
						</div>
					</now-card>

					<now-card>
						<div slot="header">
							<h4>Call to Action</h4>
						</div>
						<div slot="body">
							<p>Use cards to create focused sections with clear actions.</p>
						</div>
						<div slot="footer">
							<now-button label="Get Started" variant="primary" />
						</div>
					</now-card>
				</div>
			</section>

			<section class="showcase-section">
				<h2 class="section-title">Interactive Examples</h2>
				<p class="section-description">
					Examples showing real-world usage patterns and interactions between components.
				</p>

				<div class="interactive-example">
					<h3>Modal Dialog</h3>
					<p>Click the button to open a modal dialog:</p>
					<now-button
						label="Open Modal"
						variant="primary"
						onClick={() => setModalOpen(true)}
					/>

					<Show when={modalOpen()}>
						<div class="modal-overlay" onClick={() => setModalOpen(false)}>
							<now-modal
								title="Example Modal"
								onClose={() => setModalOpen(false)}
								onClick={(e: any) => e.stopPropagation()}
							>
								<div class="modal-content">
									<p>This is a modal dialog with ServiceNow styling.</p>
									<p>Click outside or the close button to dismiss.</p>
									<div class="modal-actions">
										<now-button label="Confirm" variant="primary" onClick={() => setModalOpen(false)} />
										<now-button label="Cancel" variant="secondary" onClick={() => setModalOpen(false)} />
									</div>
								</div>
							</now-modal>
						</div>
					</Show>
				</div>

				<div class="interactive-example">
					<h3>Dynamic Alerts</h3>
					<p>Click buttons to trigger different alert types:</p>
					<div class="button-group">
						<now-button
							label="Show Info"
							variant="secondary"
							onClick={() => setSelectedAlert('info')}
						/>
						<now-button
							label="Show Success"
							variant="secondary"
							onClick={() => setSelectedAlert('success')}
						/>
						<now-button
							label="Show Warning"
							variant="secondary"
							onClick={() => setSelectedAlert('warning')}
						/>
						<now-button
							label="Show Error"
							variant="secondary"
							onClick={() => setSelectedAlert('error')}
						/>
						<now-button
							label="Clear"
							variant="tertiary"
							onClick={() => setSelectedAlert(null)}
						/>
					</div>

					<Show when={selectedAlert()}>
						<div class="alert-result">
							<now-alert
								severity={selectedAlert() as any}
								title="Dynamic Alert"
								message={`This is a ${selectedAlert()} alert triggered by user interaction.`}
							/>
						</div>
					</Show>
				</div>

				<div class="interactive-example">
					<h3>Form Example</h3>
					<p>Complete the form to see all components working together:</p>
					<div class="form-section">
						<div class="form-field">
							<label>Name:</label>
							<now-input placeholder="Enter your name" />
						</div>
						<div class="form-field">
							<label>Category:</label>
							<now-select>
								<option>Select a category</option>
								<option>Category A</option>
								<option>Category B</option>
								<option>Category C</option>
							</now-select>
						</div>
						<div class="form-field">
							<label>
								<now-checkbox />
								<span>I agree to the terms</span>
							</label>
						</div>
						<div class="form-actions">
							<now-button label="Submit" variant="primary" />
							<now-button label="Reset" variant="secondary" />
						</div>
					</div>
				</div>
			</section>

			<section class="showcase-section">
				<h2 class="section-title">Layout & Structure</h2>
				<p class="section-description">
					Components for organizing page structure and layout.
				</p>

				<div class="layout-example">
					<h3>Divider</h3>
					<p>Use dividers to separate sections visually:</p>
					<p>Section 1 Content</p>
					<now-divider />
					<p>Section 2 Content</p>
				</div>

				<div class="layout-example">
					<h3>Panel</h3>
					<now-panel title="Collapsible Panel">
						<p>This is panel content that can be collapsed and expanded.</p>
						<ul>
							<li>Item 1</li>
							<li>Item 2</li>
							<li>Item 3</li>
						</ul>
					</now-panel>
				</div>
			</section>

			<section class="showcase-section info-section">
				<h2 class="section-title">🔧 Technical Information</h2>
				<div class="info-box">
					<h3>How ServiceNow Components Work in This App</h3>
					<ol>
						<li>
							<strong>Global Registration</strong>: The <code>&lt;sdk:now-ux-globals&gt;</code> tag in <code>index.html</code> loads all ServiceNow web components globally
						</li>
						<li>
							<strong>No Imports Needed</strong>: Components are available as custom HTML elements (e.g., <code>&lt;now-button&gt;</code>) without explicit imports
						</li>
						<li>
							<strong>Platform Managed</strong>: The isomorphic-rollup-plugin marks these components as external, so they're served by the ServiceNow platform
						</li>
						<li>
							<strong>SolidJS Integration</strong>: These web components work seamlessly with SolidJS, binding through standard element properties and events
						</li>
						<li>
							<strong>Styling</strong>: Components inherit the ServiceNow design system and can be customized with CSS classes and attributes
						</li>
					</ol>
				</div>
				<div class="info-box">
					<h3>Available Components</h3>
					<p>The ServiceNow platform provides many components through the Now Experience Framework (UXF):</p>
					<ul>
						<li><code>now-button</code> - Action buttons with variants</li>
						<li><code>now-input</code> - Text input fields</li>
						<li><code>now-select</code> - Dropdown selections</li>
						<li><code>now-checkbox</code> - Boolean input</li>
						<li><code>now-alert</code> - Alert notifications</li>
						<li><code>now-badge</code> - Status badges</li>
						<li><code>now-card</code> - Content containers</li>
						<li><code>now-modal</code> - Dialog windows</li>
						<li><code>now-divider</code> - Visual separators</li>
						<li><code>now-panel</code> - Collapsible panels</li>
						<li>And many more provided by your ServiceNow instance</li>
					</ul>
				</div>
			</section>
		</div>
	);
}
