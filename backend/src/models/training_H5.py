import os
import torch
from torch.utils.data import DataLoader
import torch.optim as optim
import torch.nn.functional as F
from H5Dataset import H5Dataset
from CloudPredictor import CloudPredictor
import matplotlib.pyplot as plt
from tqdm import tqdm
import time

# Check if GPU is available
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print(f"Using device: {device}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"GPU Memory: {torch.cuda.get_device_properties(0).total_memory / 1024**3:.1f} GB")
    # Set memory fraction to use more GPU memory
    torch.cuda.set_per_process_memory_fraction(0.9)

# Update dataset paths to new directories containing .h5 files
print("Loading dataset...")
dataset = H5Dataset([
    'JUL'
], target_size=(128, 128))  # Reduced size for faster training

# Optimize DataLoader for GPU training
loader = DataLoader(
    dataset, 
    batch_size=16,  # Increased batch size to utilize GPU better
    shuffle=True, 
    num_workers=0,  # Keep at 0 for Windows
    pin_memory=True,  # Faster data transfer to GPU
    persistent_workers=False
)

print(f"Dataset loaded with {len(dataset)} samples, {len(loader)} batches")
print(f"Batch size: 16, Estimated GPU memory per batch: ~{(16*15*128*128*4)/1024**2:.1f} MB")

model = CloudPredictor().to(device)  # Move model to GPU
print(f"Model created with {sum(p.numel() for p in model.parameters()):,} parameters")

# Use mixed precision training for better GPU utilization
scaler = torch.amp.GradScaler('cuda')

optimizer = optim.Adam(model.parameters(), lr=1e-3)

# Create output directory if it doesn't exist
output_dir = 'output'
os.makedirs(output_dir, exist_ok=True)

print("\nStarting training...")
for epoch in range(10):
    model.train()
    total_loss = 0
    start_time = time.time()
    
    # Progress bar for each epoch
    pbar = tqdm(loader, desc=f"Epoch {epoch+1}/10")
    for batch_idx, (input_imgs, output_imgs) in enumerate(pbar):
        # Move data to GPU
        input_imgs = input_imgs.to(device, non_blocking=True)
        output_imgs = output_imgs.to(device, non_blocking=True)
        
        # Use mixed precision training
        with torch.cuda.amp.autocast():
            pred = model(input_imgs)
            loss = F.mse_loss(pred, output_imgs)
        
        optimizer.zero_grad()
        scaler.scale(loss).backward()
        scaler.step(optimizer)
        scaler.update()
        
        total_loss += loss.item()
        
        # Update progress bar with current loss and GPU memory usage
        avg_loss = total_loss / (batch_idx + 1)
        gpu_memory = torch.cuda.memory_allocated() / 1024**3
        pbar.set_postfix({
            'Loss': f'{avg_loss:.4f}',
            'GPU Mem': f'{gpu_memory:.1f}GB'
        })
    
    epoch_time = time.time() - start_time
    avg_loss = total_loss / len(loader)
    print(f"Epoch {epoch+1}/10 completed in {epoch_time:.1f}s - Loss: {avg_loss:.4f}")

# Save the trained model weights to output directory
print("\nSaving model...")
torch.save(model.state_dict(), os.path.join(output_dir, 'model_weights_h5.pth'))

model.eval()
print("Running inference...")
with torch.no_grad():
    for input_imgs, _ in loader:
        input_imgs = input_imgs.to(device, non_blocking=True)  # Move to GPU for inference
        pred = model(input_imgs)
        break  # Just one batch

print("Training completed successfully! 🎉")
print(f"Model saved to: {os.path.join(output_dir, 'model_weights_h5.pth')}")
