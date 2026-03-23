use anchor_lang::prelude::*;

declare_id!("SJ2fRoGWSuxggFfTdwXuAd7B6ywX2h1X5bDLRk8DPAX"); // Reemplaza esto con el ID que te de Playground al dar "Build"

#[program]
pub mod tech_store_crud {
    use super::*;

    // CREATE: Crear producto
    pub fn create_product(ctx: Context<CreateProduct>, name: String, price: u64) -> Result<()> {
        let product = &mut ctx.accounts.product_account;
        product.admin = *ctx.accounts.admin.key;
        product.name = name;
        product.price = price;
        product.is_active = true;
        msg!("EXITO: Producto '{}' creado con precio {}", product.name, product.price);
        Ok(())
    }

    // UPDATE: Cambiar precio
    pub fn update_price(ctx: Context<UpdateProduct>, new_price: u64) -> Result<()> {
        let product = &mut ctx.accounts.product_account;
        product.price = new_price;
        msg!("EXITO: Nuevo precio para '{}': {}", product.name, product.price);
        Ok(())
    }

    // DELETE (Soft Delete): Desactivar
    pub fn deactivate(ctx: Context<UpdateProduct>) -> Result<()> {
        let product = &mut ctx.accounts.product_account;
        product.is_active = false;
        msg!("EXITO: Producto '{}' desactivado.", product.name);
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(name: String)]
pub struct CreateProduct<'info> {
    #[account(
        init, 
        payer = admin, 
        space = 8 + 32 + 32 + 8 + 1, 
        seeds = [b"product", admin.key().as_ref(), name.as_bytes()],
        bump
    )]
    pub product_account: Account<'info, ProductAccount>,
    #[account(mut)]
    pub admin: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdateProduct<'info> {
    #[account(mut, has_one = admin)]
    pub product_account: Account<'info, ProductAccount>,
    pub admin: Signer<'info>,
}

#[account]
pub struct ProductAccount {
    pub admin: Pubkey,
    pub name: String,
    pub price: u64,
    pub is_active: bool,
}