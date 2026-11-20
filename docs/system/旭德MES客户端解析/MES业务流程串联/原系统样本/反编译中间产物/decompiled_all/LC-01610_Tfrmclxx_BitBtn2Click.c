
void BitBtn2Click(int param_1)

{
  undefined4 uVar1;
  char cVar2;
  int iVar3;
  int *in_FS_OFFSET;
  undefined1 **ppuVar4;
  undefined1 *puVar5;
  int *piStack_28;
  int iStack_24;
  undefined1 *puStack_20;
  undefined1 *puStack_1c;
  int iStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iStack_10 = 4;
  do {
    uStack_8 = 0;
    iStack_10 = iStack_10 + -1;
  } while (iStack_10 != 0);
  puStack_20 = &LAB_008b8599;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  piStack_28 = (int *)0x8b84ae;
  FUN_00404894(&uStack_8);
  piStack_28 = (int *)0x8b84b6;
  FUN_00404894(&uStack_c);
  piStack_28 = (int *)0x8b84be;
  FUN_00404894(&iStack_10);
  piStack_28 = (int *)0x8b84c6;
  FUN_00404894(&stack0xffffffec);
  piStack_28 = (int *)0x8b84ce;
  FUN_00404894(&stack0xffffffe8);
  piStack_28 = (int *)0x8b84d6;
  FUN_00404894(&puStack_1c);
  piStack_28 = &iStack_10;
  puVar5 = &stack0xffffffec;
  ppuVar4 = &puStack_1c;
  cVar2 = FUN_008dbf20(*(undefined4 *)PTR_DAT_00a7e008,&uStack_8,&uStack_c,ppuVar4,&stack0xffffffe8)
  ;
  if (cVar2 != '\0') {
    FUN_004048e8(param_1 + 0x430,uStack_8);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x404),uStack_c);
    FUN_004095b4(iStack_10,&puStack_20);
    iVar3 = FUN_00404b4c(puStack_20);
    if (0 < iVar3) {
      uVar1 = *(undefined4 *)(param_1 + 0x404);
      FUN_00451a88(uVar1,&piStack_28);
      FUN_00404c0c(&iStack_24,3);
      FUN_00451ab8(uVar1,iStack_24);
    }
    (**(code **)(**(int **)(param_1 + 0x424) + 200))(*(int **)(param_1 + 0x424),1);
  }
  *in_FS_OFFSET = (int)ppuVar4;
  FUN_004048b8(&piStack_28,2,puVar5,&LAB_008b85a0);
  FUN_004048b8(&puStack_20,7);
  return;
}

