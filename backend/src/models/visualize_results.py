import torch
import torch.nn.functional as F
from H5Dataset import H5Dataset
from CloudPredictor import CloudPredictor
import matplotlib.pyplot as plt
import numpy as np

# Load the trained model
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print(f"Using device: {device}")

model = CloudPredictor().to(device)
model.load_state_dict(torch.load('output/model_weights_h5.pth', map_location=device))
model.eval()
print("Model loaded successfully!")

# Load test data
print("Loading test data...")
test_dataset = H5Dataset(['JUL'], target_size=(128, 128))
test_loader = torch.utils.data.DataLoader(test_dataset, batch_size=1, shuffle=False)

def visualize_sample(input_imgs, target_imgs, pred_imgs, sample_idx):
    """Visualize input, target, and prediction images"""
    
    # Convert tensors to numpy arrays and move to CPU
    input_imgs = input_imgs.cpu().numpy().squeeze(0)  # Remove batch dimension
    target_imgs = target_imgs.cpu().numpy().squeeze(0)
    pred_imgs = pred_imgs.cpu().numpy().squeeze(0)
    
    # Create figure with subplots
    fig, axes = plt.subplots(3, 3, figsize=(15, 15))
    fig.suptitle(f'Sample {sample_idx + 1}: Input vs Target vs Prediction', fontsize=16)
    
    # Plot input images (6 channels)
    input_titles = ['Input VIS', 'Input MIR', 'Input SWIR', 'Input VIS', 'Input MIR', 'Input SWIR']
    for i in range(6):
        row, col = i // 3, i % 3
        if row < 2:  # Only first 2 rows for input
            axes[row, col].imshow(input_imgs[i], cmap='viridis', aspect='auto')
            axes[row, col].set_title(input_titles[i])
            axes[row, col].axis('off')
    
    # Plot target images (9 channels)
    target_titles = ['Target t+1', 'Target t+2', 'Target t+3', 'Target t+1', 'Target t+2', 'Target t+3', 
                     'Target t+1', 'Target t+2', 'Target t+3']
    for i in range(9):
        row = i // 3
        col = i % 3
        axes[row, col].imshow(target_imgs[i], cmap='viridis', aspect='auto')
        axes[row, col].set_title(target_titles[i])
        axes[row, col].axis('off')
    
    plt.tight_layout()
    plt.savefig(f'output/sample_{sample_idx + 1}_targets.png', dpi=150, bbox_inches='tight')
    
    # Create figure for predictions
    fig2, axes2 = plt.subplots(3, 3, figsize=(15, 15))
    fig2.suptitle(f'Sample {sample_idx + 1}: Predictions', fontsize=16)
    
    pred_titles = ['Pred t+1', 'Pred t+2', 'Pred t+3', 'Pred t+1', 'Pred t+2', 'Pred t+3', 
                   'Pred t+1', 'Pred t+2', 'Pred t+3']
    for i in range(9):
        row = i // 3
        col = i % 3
        axes2[row, col].imshow(pred_imgs[i], cmap='viridis', aspect='auto')
        axes2[row, col].set_title(pred_titles[i])
        axes2[row, col].axis('off')
    
    plt.tight_layout()
    plt.savefig(f'output/sample_{sample_idx + 1}_predictions.png', dpi=150, bbox_inches='tight')
    
    # Create comparison figure
    fig3, axes3 = plt.subplots(3, 3, figsize=(15, 15))
    fig3.suptitle(f'Sample {sample_idx + 1}: Target vs Prediction Comparison', fontsize=16)
    
    for i in range(9):
        row = i // 3
        col = i % 3
        
        # Create side-by-side comparison
        combined = np.hstack([target_imgs[i], pred_imgs[i]])
        axes3[row, col].imshow(combined, cmap='viridis', aspect='auto')
        axes3[row, col].set_title(f'Channel {i+1}: Target | Prediction')
        axes3[row, col].axis('off')
        
        # Add vertical line separator
        axes3[row, col].axvline(x=128, color='red', linestyle='--', linewidth=2)
    
    plt.tight_layout()
    plt.savefig(f'output/sample_{sample_idx + 1}_comparison.png', dpi=150, bbox_inches='tight')
    
    print(f"Saved visualization for sample {sample_idx + 1}")

# Run inference and visualize
print("\nRunning inference and creating visualizations...")
with torch.no_grad():
    for i, (input_imgs, target_imgs) in enumerate(test_loader):
        if i >= 3:  # Visualize only 3 samples
            break
            
        input_imgs = input_imgs.to(device)
        target_imgs = target_imgs.to(device)
        
        # Get prediction
        pred_imgs = model(input_imgs)
        
        # Calculate loss
        loss = F.mse_loss(pred_imgs, target_imgs)
        
        print(f"Processing sample {i+1} (Loss: {loss.item():.6f})...")
        
        # Create visualizations
        visualize_sample(input_imgs, target_imgs, pred_imgs, i)
        
        # Print statistics
        print(f"  Input range: [{input_imgs.min():.3f}, {input_imgs.max():.3f}]")
        print(f"  Target range: [{target_imgs.min():.3f}, {target_imgs.max():.3f}]")
        print(f"  Prediction range: [{pred_imgs.min():.3f}, {pred_imgs.max():.3f}]")
        print()

print("\nVisualization completed! 🎉")
print("Check the 'output' folder for the generated images:")
print("- sample_X_targets.png: Input and target images")
print("- sample_X_predictions.png: Model predictions")
print("- sample_X_comparison.png: Side-by-side comparison")
print("\nYou can now see exactly what your model is predicting!")
